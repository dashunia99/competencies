"""Reproducible development data. Run explicitly after Alembic migrations."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal
from app.core.security import hash_password, verify_password
from app.models.base import (
    Role, Grade, Stack, User, UserRole, Competency, CompetencyBlock,
    LearningProgram, ProgramItem, ProgramCompetency, Material, Task, UserProgram,
)
from app.roles import ROLE_NAMES
from scripts.db.seed_matrix import seed_excel_matrix, MATRIX_DIR

DEMO_PASSWORD = "WebantDemo2026!"
ACCOUNTS = (
    ("admin@webant.ru", "Администратор", "Администратор", "Python-backend", "Senior"),
    ("expert@webant.ru", "Эксперт Python", "Эксперт", "Python-backend", "Senior"),
    ("employee@webant.ru", "Сотрудник Python", "Сотрудник", "Python-backend", "Junior"),
    ("expert-flutter@webant.ru", "Эксперт Flutter", "Эксперт", "Flutter", "Senior"),
    ("employee-flutter@webant.ru", "Сотрудник Flutter", "Сотрудник", "Flutter", "Junior"),
    ("expert-android@webant.ru", "Эксперт Android", "Эксперт", "Android", "Senior"),
    ("employee-android@webant.ru", "Сотрудник Android", "Сотрудник", "Android", "Junior"),
)


def get_or_create(db, model, **key):
    record = db.query(model).filter_by(**key).first()
    if record is None:
        record = model(**key)
        db.add(record)
        db.flush()
    return record


def seed_dev_data():
    # Validate both input files before making changes.
    for filename in ("android.xlsx", "flutter.xlsx"):
        if not (MATRIX_DIR / filename).is_file():
            raise FileNotFoundError(MATRIX_DIR / filename)
    with SessionLocal() as db, db.begin():
        seed_excel_matrix(MATRIX_DIR / "android.xlsx", "Android", db=db)
        seed_excel_matrix(MATRIX_DIR / "flutter.xlsx", "Flutter", db=db)
        roles = {name: get_or_create(db, Role, name=name) for name in ROLE_NAMES}
        grades = {name: get_or_create(db, Grade, name=name) for name in ("Junior", "Middle", "Senior")}
        stacks = {name: get_or_create(db, Stack, name=name) for name in ("Python-backend", "Flutter", "Android")}
        theme = get_or_create(db, CompetencyBlock, name="Python: архитектура", parent_id=None)
        section = get_or_create(db, CompetencyBlock, name="SOLID и FastAPI", parent_id=theme.id)
        get_or_create(db, Competency, stack_id=stacks["Python-backend"].id,
                      block_id=section.id, name="Применяет принципы SOLID и разделяет слои в FastAPI")
        users = {}
        for email, fio, role_name, stack_name, grade_name in ACCOUNTS:
            user = db.query(User).filter_by(email=email).first()
            if user is None:
                user = User(email=email, fio=fio, password_hash=hash_password(DEMO_PASSWORD))
                db.add(user)
                db.flush()
            user.stack_id = stacks[stack_name].id
            user.grade_id = grades[grade_name].id
            user.is_active = True
            if not verify_password(DEMO_PASSWORD, user.password_hash):
                user.password_hash = hash_password(DEMO_PASSWORD)
            db.query(UserRole).filter_by(user_id=user.id).delete(synchronize_session=False)
            db.add(UserRole(user_id=user.id, role_id=roles[role_name].id))
            user.expert_id = None
            users[email] = user
        db.flush()
        experts = {stack_name: users[email] for email, _, role, stack_name, _ in ACCOUNTS if role == "Эксперт"}
        for email, _, role, stack_name, _ in ACCOUNTS:
            if role == "Сотрудник":
                users[email].expert_id = experts[stack_name].id
        docs = {"Python-backend": "https://docs.python.org/3/", "Flutter": "https://docs.flutter.dev/", "Android": "https://developer.android.com/guide"}
        for stack_name, stack in stacks.items():
            program = get_or_create(db, LearningProgram, name=f"Демо: онбординг {stack_name}")
            program.creator_id = users["admin@webant.ru"].id
            program.description = f"Учебная программа {stack_name}"
            competencies = db.query(Competency).filter_by(stack_id=stack.id).order_by(Competency.id).all()
            if not competencies:
                raise ValueError(f"No competencies imported for {stack_name}")
            position = db.query(ProgramItem).filter_by(program_id=program.id).count()
            for comp in competencies:
                get_or_create(db, ProgramCompetency, program_id=program.id, competency_id=comp.id)
                material = get_or_create(db, Material, competency_id=comp.id, name=f"Руководство: {comp.name}")
                material.link = docs[stack_name]
                task = get_or_create(db, Task, competency_id=comp.id, name=f"Практика: {comp.name}")
                if not task.description:
                    task.description = f"Подготовьте пример, демонстрирующий навык: {comp.name}"
                for field, item_id in (("material_id", material.id), ("task_id", task.id)):
                    key = {"program_id": program.id, field: item_id}
                    if db.query(ProgramItem).filter_by(**key).first() is None:
                        position += 1
                        db.add(ProgramItem(**key, position=position))
            for email, _, role, user_stack, _ in ACCOUNTS:
                if role == "Сотрудник" and user_stack == stack_name:
                    get_or_create(db, UserProgram, user_id=users[email].id, program_id=program.id)
    print("Development data ready. Demo account password: " + DEMO_PASSWORD)


if __name__ == "__main__":
    seed_dev_data()
