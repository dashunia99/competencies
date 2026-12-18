"""Reproducible development data. Run explicitly after Alembic migrations."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.core.database import SessionLocal
from app.core.config import settings
from app.core.init_db import ensure_seed_accounts
from app.models.base import (
    Role, Grade, Stack, User, Competency,
    LearningProgram, ProgramItem, ProgramCompetency, Material, Task,
)
from scripts.db.seed_matrix import seed_excel_matrix, MATRIX_DIR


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
        ensure_seed_accounts(db)
        for role_name in ("Администратор", "Эксперт", "Сотрудник"):
            get_or_create(db, Role, name=role_name)
        for grade_name in ("Junior", "Middle", "Senior"):
            get_or_create(db, Grade, name=grade_name)
        stacks = {name: get_or_create(db, Stack, name=name) for name in ("Flutter", "Android")}
        admin = db.query(User).filter_by(email=settings.initial_admin_email).one()
        docs = {"Flutter": "https://docs.flutter.dev/", "Android": "https://developer.android.com/guide"}
        for stack_name, stack in stacks.items():
            program = get_or_create(db, LearningProgram, name=f"Демо: онбординг {stack_name}")
            program.creator_id = admin.id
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
    print("Development data ready.")


if __name__ == "__main__":
    seed_dev_data()