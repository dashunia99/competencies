from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, verify_user_access
from app.models.base import (
    User,
    LearningProgram,
    UserProgram,
    ProgramItem,
    Competency,
    Material,
    Task,
    UserTaskProgress,
    UserMaterialProgress,
    UserProgress,
    Submission,
    File as FileModel,
)

router = APIRouter(prefix="", tags=["Личный кабинет и задания"])

MAX_ATTEMPTS = 2


def _matches_user_stack(db: Session, competency_id: Optional[int], stack_id: Optional[int]) -> bool:
    if competency_id is None or stack_id is None:
        return True
    competency = db.query(Competency).filter(Competency.id == competency_id).first()
    return competency is None or competency.stack_id is None or competency.stack_id == stack_id


# 1. Личный кабинет сотрудника
@router.get("/users/me/overview", summary="Личный кабинет сотрудника")
def get_my_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    profile = {
        "id": current_user.id,
        "fio": current_user.fio,
        "position": current_user.position,
        "stack_id": current_user.stack_id,
        "stack": current_user.stack.name if current_user.stack else None,
        "grade_id": current_user.grade_id,
        "grade": current_user.grade.name if current_user.grade else None,
        "start_date": current_user.start_date,
    }

    user_progs = db.query(UserProgram).filter(UserProgram.user_id == current_user.id).all()
    if not user_progs:
        return {"profile": profile, "programs": []}

    programs_res = []
    for up in user_progs:
        prog = db.query(LearningProgram).filter(LearningProgram.id == up.program_id).first()
        if not prog:
            continue

        items = (
            db.query(ProgramItem)
            .filter(ProgramItem.program_id == prog.id)
            .order_by(ProgramItem.position)
            .all()
        )

        elements = []
        for it in items:
            if it.material_id:
                mat = db.query(Material).filter(Material.id == it.material_id).first()
                if mat and not _matches_user_stack(db, mat.competency_id, current_user.stack_id):
                    continue
                mat_prog = db.query(UserMaterialProgress).filter(
                    UserMaterialProgress.user_id == current_user.id,
                    UserMaterialProgress.material_id == it.material_id,
                ).first()
                elements.append({
                    "type": "material",
                    "id": it.material_id,
                    "name": mat.name if mat else "Материал",
                    "link": mat.link if mat else None,
                    "is_completed": bool(mat_prog and mat_prog.is_completed),
                    "position": it.position,
                })
            else:
                task = db.query(Task).filter(Task.id == it.task_id).first()
                if task and not _matches_user_stack(db, task.competency_id, current_user.stack_id):
                    continue
                task_prog = db.query(UserTaskProgress).filter(
                    UserTaskProgress.user_id == current_user.id,
                    UserTaskProgress.task_id == it.task_id,
                ).first()
                submissions = (
                    db.query(Submission)
                    .filter(
                        Submission.user_id == current_user.id,
                        Submission.task_id == it.task_id,
                    )
                    .order_by(Submission.attempt_number)
                    .all()
                )
                last_submission = submissions[-1] if submissions else None
                submission_details = []
                for submission in submissions:
                    submission_details.append({
                        "id": submission.id,
                        "attempt_number": submission.attempt_number,
                        "status": submission.status,
                        "content": submission.content,
                        "link": submission.link,
                        "comment": submission.comment,
                        "submitted_at": submission.created_at,
                        "files": [
                            {
                                "id": file.id,
                                "original_name": file.original_name,
                                "size_bytes": file.size_bytes,
                            }
                            for file in db.query(FileModel).filter(
                                FileModel.entity_type == "submission",
                                FileModel.entity_id == submission.id,
                                FileModel.status == "uploaded",
                            ).all()
                        ],
                    })
                competency = (
                    db.query(Competency).filter(Competency.id == task.competency_id).first()
                    if task and task.competency_id else None
                )
                task_title = task.name if task else "Задание"
                task_description = task.description if task else None
                competency_title = competency.name if competency else None
                if (
                    task
                    and competency
                    and competency.description
                    and task.name == f"Практика: {competency.name}"
                ):
                    task_title = f"Практика: {competency.description}"
                if competency and competency.description and competency.name.endswith("..."):
                    competency_title = competency.description
                    # Expand only the exact seed-generated condition. Preserve
                    # independently authored or edited task descriptions.
                    if task_description == f"Подготовьте пример, демонстрирующий навык: {competency.name}":
                        task_description = f"Подготовьте пример, демонстрирующий навык: {competency.description}"
                if (
                    task
                    and competency
                    and (competency.description or competency.name).startswith("Объясняет принципы ООП на примерах")
                    and task.description in (
                        f"Подготовьте пример, демонстрирующий навык: {competency.name}",
                        f"Подготовьте пример, демонстрирующий навык: {competency.description}",
                    )
                ):
                    task_description = (
                        "Разработайте небольшую модель системы уведомлений, используя принципы ООП.\n"
                        "Опишите общий контракт отправки уведомлений через интерфейс и реализуйте два способа отправки, например Email и SMS.\n"
                        "Вынесите общее поведение в абстрактный класс. Покажите наследование и переопределение метода в конкретной реализации.\n"
                        "Создайте сервис, который получает отправитель через композицию и работает с ним через общий интерфейс. Продемонстрируйте замену Email на SMS без изменения сервиса.\n"
                        "В README объясните, чем в вашем решении отличаются интерфейс, абстрактный класс, наследование и композиция. Добавьте пример запуска и приложите ссылку на Pull Request при сдаче."
                    )
                materials = (
                    [
                        material
                        for material in db.query(Material)
                        .filter(Material.competency_id == competency.id)
                        .order_by(Material.id)
                        .all()
                        if _matches_user_stack(db, material.competency_id, current_user.stack_id)
                    ]
                    if competency else []
                )
                elements.append({
                    "type": "task",
                    "id": it.task_id,
                    "name": task_title,
                    "description": task_description,
                    "competency": competency_title,
                    "max_attempts": task.max_attempts if task else MAX_ATTEMPTS,
                    "status": task_prog.status if task_prog else "not_started",
                    "started_at": task_prog.started_at if task_prog else None,
                    "attempts_used": len(submissions),
                    "last_submission": submission_details[-1] if last_submission else None,
                    "submissions": submission_details,
                    "materials": [
                        {"id": material.id, "title": material.name, "url": material.link}
                        for material in materials
                    ],
                    "position": it.position,
                })

        programs_res.append({
            "id": prog.id,
            "name": prog.name,
            "description": prog.description,
            "stack_id": current_user.stack_id,
            "status": up.status,
            "items": elements,
        })

    return {"profile": profile, "programs": programs_res}


# 2. Карточка учебного материала
@router.get("/materials/{material_id}", summary="Карточка учебного материала")
def get_material(
    material_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Материал не найден")

    mat_prog = db.query(UserMaterialProgress).filter(
        UserMaterialProgress.user_id == current_user.id,
        UserMaterialProgress.material_id == material_id,
    ).first()

    return {
        "id": material.id,
        "name": material.name,
        "link": material.link,
        "competency_id": material.competency_id,
        "is_completed": bool(mat_prog and mat_prog.is_completed),
    }


# 3. Отметить материал как изученный
@router.post("/materials/{material_id}/complete", summary="Отметить материал как изученный")
def complete_material(
    material_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    material = db.query(Material).filter(Material.id == material_id).first()
    if not material:
        raise HTTPException(status_code=404, detail="Материал не найден")

    prog = db.query(UserMaterialProgress).filter(
        UserMaterialProgress.user_id == current_user.id,
        UserMaterialProgress.material_id == material_id,
    ).first()

    if not prog:
        prog = UserMaterialProgress(
            user_id=current_user.id,
            material_id=material_id,
            is_completed=True,
        )
        db.add(prog)
    else:
        prog.is_completed = True

    db.commit()
    return {"material_id": material_id, "is_completed": True}


# 4. Старт задания
@router.post("/assignments/{task_id}/start", summary="Нажать «Приступить» (статус in_progress)")
def start_assignment(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Задание не найдено")

    user_prog_ids = [
        up.program_id
        for up in db.query(UserProgram).filter(UserProgram.user_id == current_user.id).all()
    ]
    is_in_program = db.query(ProgramItem).filter(
        ProgramItem.program_id.in_(user_prog_ids),
        ProgramItem.task_id == task_id,
    ).first()

    if not is_in_program:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Вы можете начать только задание из своей назначенной программы",
        )

    progress = db.query(UserTaskProgress).filter(
        UserTaskProgress.user_id == current_user.id,
        UserTaskProgress.task_id == task_id,
    ).first()

    if progress and progress.status in ["in_progress", "on_review", "accepted"]:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Задание уже начато или выполнено (статус: {progress.status})",
        )

    now = datetime.utcnow()
    if not progress:
        progress = UserTaskProgress(
            user_id=current_user.id,
            task_id=task_id,
            status="in_progress",
            started_at=now,
        )
        db.add(progress)
    else:
        progress.status = "in_progress"
        progress.started_at = now

    db.commit()
    db.refresh(progress)

    return {
        "task_id": task.id,
        "name": task.name,
        "status": progress.status,
        "started_at": progress.started_at,
    }


# 5. Карточка задания со статусом, последней сдачей и остатком попыток
@router.get("/assignments/{task_id}", summary="Карточка задания со статусом текущего сотрудника")
def get_assignment(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Задание не найдено")

    progress = db.query(UserTaskProgress).filter(
        UserTaskProgress.user_id == current_user.id,
        UserTaskProgress.task_id == task_id,
    ).first()

    # Ищем последнюю сдачу и считаем попытки
    submissions = (
        db.query(Submission)
        .filter(Submission.user_id == current_user.id, Submission.task_id == task_id)
        .order_by(Submission.attempt_number)
        .all()
    )
    used_attempts = len(submissions)
    last_sub = submissions[-1] if submissions else None

    return {
        "id": task.id,
        "name": task.name,
        "description": task.description,
        "status": progress.status if progress else "not_started",
        "started_at": progress.started_at if progress else None,
        "remaining_attempts": max(0, MAX_ATTEMPTS - used_attempts),
        "last_submission": {
            "attempt_number": last_sub.attempt_number,
            "decision": last_sub.status,
            "comment": last_sub.comment,
            "reviewed_at": last_sub.reviewed_at,
        } if last_sub else None,
    }


# 6. Сводный прогресс сотрудника по компетенциям и уровням
@router.get("/users/{user_id}/progress", summary="Сводный прогресс и уровни компетенций сотрудника")
def get_user_competency_progress(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    verify_user_access(target_user_id=user_id, current_user=current_user)

    progress_rows = db.query(UserProgress).filter(UserProgress.user_id == user_id).all()
    result = []
    for pr in progress_rows:
        comp = db.query(Competency).filter(Competency.id == pr.competency_id).first()
        if comp:
            result.append({
                "competency_id": comp.id,
                "competency_name": comp.name,
                "level": comp.level,
                "status": pr.status,
            })
    return result
