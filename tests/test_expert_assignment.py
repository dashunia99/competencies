import pytest
from app.core.database import SessionLocal
from app.models.base import User
from tests.conftest import authorization


@pytest.fixture
def assignment(client, admin_tokens):
    headers = authorization(admin_tokens['access_token'])
    def create(email, role, **extra):
        response = client.post('/api/v1/users/', headers=headers, json={
            'fio': 'Тест назначения', 'email': email,
            'password': 'AssignmentTest2026!', 'role_name': role, **extra,
        })
        assert response.status_code == 201, response.text
        return response.json()
    expert = create('assignment-expert@example.com', 'Эксперт')
    employee = create('assignment-employee@example.com', 'Сотрудник')
    return headers, expert, employee, create


def test_assignment_persists_and_can_be_replaced_and_removed(client, assignment):
    headers, expert, employee, create = assignment
    second = create('assignment-second@example.com', 'Эксперт')
    for expert_id in [expert['id'], second['id'], None]:
        response = client.patch(f"/api/v1/users/{employee['id']}", headers=headers, json={'expert_id': expert_id})
        assert response.status_code == 200, response.text
        assert response.json()['expert_id'] == expert_id
        with SessionLocal() as db:
            assert db.get(User, employee['id']).expert_id == expert_id
        card = client.get(f"/api/v1/users/{employee['id']}", headers=headers).json()
        listing = next(u for u in client.get('/api/v1/users/', headers=headers).json() if u['id'] == employee['id'])
        assert card['expert_id'] == listing['expert_id'] == expert_id
        assert card['expert_name'] == ('Тест назначения' if expert_id else None)
        profile = client.patch(f"/api/v1/users/{employee['id']}", headers=headers, json={'position': 'Разработчик'})
        assert profile.json()['expert_id'] == expert_id


def test_creation_with_expert_persists(client, assignment):
    _, expert, _, create = assignment
    employee = create('assignment-created@example.com', 'Сотрудник', expert_id=expert['id'])
    with SessionLocal() as db:
        assert db.get(User, employee['id']).expert_id == expert['id']


@pytest.mark.parametrize('invalid', ['missing', 'employee', 'inactive'])
def test_invalid_experts_are_rejected_without_changing_assignment(client, assignment, invalid):
    headers, expert, employee, _ = assignment
    expert_id = 999999 if invalid == 'missing' else employee['id'] if invalid == 'employee' else expert['id']
    if invalid == 'inactive':
        client.post(f"/api/v1/users/{expert['id']}/block", headers=headers)
    response = client.patch(f"/api/v1/users/{employee['id']}", headers=headers, json={'expert_id': expert_id})
    assert response.status_code in (400, 404), response.text
    with SessionLocal() as db:
        assert db.get(User, employee['id']).expert_id is None


def test_expert_cannot_assign_themselves(client, assignment):
    _, expert, employee, _ = assignment
    token = client.post('/api/v1/auth/login', json={'email': expert['email'], 'password': 'AssignmentTest2026!'}).json()['access_token']
    response = client.patch(f"/api/v1/users/{employee['id']}", headers=authorization(token), json={'expert_id': expert['id']})
    assert response.status_code == 403


def test_assignment_migration_preserves_existing_users(tmp_path):
    import importlib.util
    from pathlib import Path
    import sqlalchemy as sa
    from alembic.migration import MigrationContext
    from alembic.operations import Operations

    path = Path(__file__).resolve().parents[1] / 'migrations/versions/2f6d3a9c8b10_add_user_expert_assignment.py'
    spec = importlib.util.spec_from_file_location('assignment_migration', path)
    migration = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(migration)
    engine = sa.create_engine(f'sqlite:///{(tmp_path / "legacy.sqlite3").as_posix()}')
    with engine.begin() as connection:
        connection.exec_driver_sql('CREATE TABLE users (id INTEGER PRIMARY KEY, fio TEXT NOT NULL)')
        connection.exec_driver_sql("INSERT INTO users VALUES (1, 'Existing user')")
        with Operations.context(MigrationContext.configure(connection)):
            migration.upgrade()
        assert connection.exec_driver_sql('SELECT fio, expert_id FROM users WHERE id=1').one() == ('Existing user', None)
        assert any(fk['constrained_columns'] == ['expert_id'] for fk in sa.inspect(connection).get_foreign_keys('users'))
        with Operations.context(MigrationContext.configure(connection)):
            migration.downgrade()
        assert connection.exec_driver_sql('SELECT fio FROM users WHERE id=1').scalar_one() == 'Existing user'
    engine.dispose()
