from app.core.database import SessionLocal
from app.models.base import Stack
from app.roles import ROLE_NAMES
from tests.conftest import authorization


def create_user(client, admin_tokens, email, role_name):
    response = client.post(
        "/api/v1/users/",
        json={
            "fio": f"Test {email}",
            "email": email,
            "password": "MatrixProgramTest2026!",
            "role_name": role_name,
        },
        headers=authorization(admin_tokens["access_token"]),
    )
    assert response.status_code == 201, response.text
    return response.json()


def login_headers(client, email):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": "MatrixProgramTest2026!"},
    )
    assert response.status_code == 200, response.text
    return authorization(response.json()["access_token"])


def create_stack():
    with SessionLocal() as db:
        stack = Stack(name="Matrix test stack")
        db.add(stack)
        db.commit()
        db.refresh(stack)
        return stack.id


def test_expert_can_manage_matrix_blocks_and_competencies(client, admin_tokens):
    expert = create_user(client, admin_tokens, "matrix-expert@example.com", ROLE_NAMES[1])
    expert_headers = login_headers(client, expert["email"])
    stack_id = create_stack()

    root = client.post(
        "/api/v1/matrices/blocks",
        json={"name": "Programming", "description": "Root block"},
        headers=expert_headers,
    )
    assert root.status_code == 201, root.text

    child = client.post(
        "/api/v1/matrices/blocks",
        json={"name": "Python", "parent_id": root.json()["id"]},
        headers=expert_headers,
    )
    assert child.status_code == 201, child.text

    listed_blocks = client.get("/api/v1/matrices/blocks", headers=expert_headers)
    assert listed_blocks.status_code == 200
    assert {block["name"] for block in listed_blocks.json()} == {"Programming", "Python"}

    updated = client.put(
        f"/api/v1/matrices/blocks/{child.json()['id']}",
        json={"name": "Python fundamentals"},
        headers=expert_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Python fundamentals"

    self_parent = client.put(
        f"/api/v1/matrices/blocks/{root.json()['id']}",
        json={"parent_id": root.json()["id"]},
        headers=expert_headers,
    )
    assert self_parent.status_code == 400

    deleted = client.delete(
        f"/api/v1/matrices/blocks/{child.json()['id']}",
        headers=expert_headers,
    )
    assert deleted.status_code == 204

    competency = client.post(
        "/api/v1/matrices/competencies",
        json={
            "name": "FastAPI",
            "description": "Build an API",
            "stack_id": stack_id,
            "block_id": root.json()["id"],
        },
        headers=expert_headers,
    )
    assert competency.status_code == 201, competency.text

    filtered = client.get(
        f"/api/v1/matrices/competencies?stack_id={stack_id}",
        headers=expert_headers,
    )
    assert filtered.status_code == 200
    assert [item["name"] for item in filtered.json()] == ["FastAPI"]

    invalid_competency = client.post(
        "/api/v1/matrices/competencies",
        json={"name": "Broken", "stack_id": stack_id, "block_id": 999999},
        headers=expert_headers,
    )
    assert invalid_competency.status_code == 404


def test_employee_cannot_create_matrix_block(client, admin_tokens):
    employee = create_user(client, admin_tokens, "matrix-employee@example.com", ROLE_NAMES[0])
    employee_headers = login_headers(client, employee["email"])

    response = client.post(
        "/api/v1/matrices/blocks",
        json={"name": "Unauthorized"},
        headers=employee_headers,
    )

    assert response.status_code == 403


def test_expert_can_create_update_list_and_delete_program(client, admin_tokens):
    expert = create_user(client, admin_tokens, "program-expert@example.com", ROLE_NAMES[1])
    expert_headers = login_headers(client, expert["email"])

    created = client.post(
        "/api/v1/programs/",
        json={"name": "Onboarding", "description": "Initial program"},
        headers=expert_headers,
    )
    assert created.status_code == 201, created.text
    program_id = created.json()["id"]

    listed = client.get("/api/v1/programs/", headers=expert_headers)
    assert listed.status_code == 200
    assert any(program["id"] == program_id for program in listed.json())

    detail = client.get(f"/api/v1/programs/{program_id}", headers=expert_headers)
    assert detail.status_code == 200
    assert detail.json()["items"] == []

    updated = client.patch(
        f"/api/v1/programs/{program_id}",
        json={"name": "Updated onboarding"},
        headers=expert_headers,
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Updated onboarding"

    invalid_item = client.put(
        f"/api/v1/programs/{program_id}/items",
        json={"items": [{"task_id": 999999}]},
        headers=expert_headers,
    )
    assert invalid_item.status_code == 404

    deleted = client.delete(f"/api/v1/programs/{program_id}", headers=expert_headers)
    assert deleted.status_code == 204

    missing = client.get(f"/api/v1/programs/{program_id}", headers=expert_headers)
    assert missing.status_code == 404


def test_program_item_requires_exactly_one_target(client, admin_tokens):
    expert = create_user(client, admin_tokens, "program-validation@example.com", ROLE_NAMES[1])
    expert_headers = login_headers(client, expert["email"])
    program = client.post(
        "/api/v1/programs/",
        json={"name": "Validation program"},
        headers=expert_headers,
    )
    assert program.status_code == 201

    invalid_items = [
        {},
        {"task_id": 1, "material_id": 1},
    ]
    for item in invalid_items:
        response = client.put(
            f"/api/v1/programs/{program.json()['id']}/items",
            json={"items": [item]},
            headers=expert_headers,
        )
        assert response.status_code == 422
