from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    hash_password,
    get_current_user,
    require_roles,
    verify_user_access,
)
from app.models.base import (
    User,
    Role,
    UserRole,
    Stack,
    Grade,
    LearningProgram,
    ProgramCompetency,
    ProgramItem,
    Competency,
    Material,
    Task,
    UserProgram,
)
from app.schemas.users import CreateUserSchema, UserSchema, UpdateUserSchema

router = APIRouter(prefix="/users", tags=["Пользователи"])


class AssignProgramRequest(BaseModel):
    program_id: int


def _validate_expert_assignment(db: Session, expert_id: Optional[int], role_name: Optional[str], user_id: Optional[int] = None):
    if expert_id is None:
        return
    if role_name != "Сотрудник":
        raise HTTPException(status_code=400, detail="Эксперта можно закрепить только за сотрудником")
    expert = db.get(User, expert_id)
    if not expert:
        raise HTTPException(status_code=404, detail="Технический эксперт не найден")
    if expert.id == user_id or not expert.is_active or not any(role.name == "Эксперт" for role in expert.roles):
        raise HTTPException(status_code=400, detail="Выберите активного пользователя с ролью Эксперт")


def _expert_fields(user: User) -> dict:
    return {"expert_id": user.expert_id, "expert_name": user.expert.fio if user.expert else None}


def _program_stack_ids(db: Session, program_ids: List[int]) -> dict:
    stack_ids = {program_id: set() for program_id in program_ids}
    if not program_ids:
        return stack_ids

    program_competencies = (
        db.query(ProgramCompetency.program_id, Competency.stack_id)
        .join(Competency, Competency.id == ProgramCompetency.competency_id)
        .filter(ProgramCompetency.program_id.in_(program_ids))
        .all()
    )
    task_competencies = (
        db.query(ProgramItem.program_id, Competency.stack_id)
        .join(Task, Task.id == ProgramItem.task_id)
        .join(Competency, Competency.id == Task.competency_id)
        .filter(ProgramItem.program_id.in_(program_ids))
        .all()
    )
    material_competencies = (
        db.query(ProgramItem.program_id, Competency.stack_id)
        .join(Material, Material.id == ProgramItem.material_id)
        .join(Competency, Competency.id == Material.competency_id)
        .filter(ProgramItem.program_id.in_(program_ids))
        .all()
    )

    for program_id, stack_id in program_competencies + task_competencies + material_competencies:
        if stack_id is not None:
            stack_ids[program_id].add(stack_id)
    return stack_ids


def _sync_employee_programs(db: Session, user: User, stack_id: Optional[int], assigned_by: int) -> None:
    program_ids = [program_id for (program_id,) in db.query(LearningProgram.id).all()]
    program_stacks = _program_stack_ids(db, program_ids)
    assignments = db.query(UserProgram).filter(UserProgram.user_id == user.id).all()
    assigned_program_ids = {assignment.program_id for assignment in assignments}

    for assignment in assignments:
        assigned_stacks = program_stacks.get(assignment.program_id, set())
        if stack_id not in assigned_stacks:
            db.delete(assignment)
            assigned_program_ids.discard(assignment.program_id)

    if stack_id is None:
        return

    for program_id, assigned_stacks in program_stacks.items():
        if stack_id in assigned_stacks and program_id not in assigned_program_ids:
            db.add(UserProgram(
                user_id=user.id,
                program_id=program_id,
                assigned_by=assigned_by,
            ))


def _check_last_active_admin(user: User, db: Session) -> bool:
    """Проверяет, является ли пользователь последним активным администратором."""
    admin_role = db.query(Role).filter(Role.name == "Администратор").first()
    if not admin_role:
        return False

    is_admin = db.query(UserRole).filter(
        UserRole.user_id == user.id,
        UserRole.role_id == admin_role.id
    ).first()

    if not is_admin:
        return False

    active_admins_count = (
        db.query(User)
        .join(UserRole, User.id == UserRole.user_id)
        .filter(UserRole.role_id == admin_role.id, User.is_active.is_(True))
        .count()
    )
    return active_admins_count <= 1



def _user_response(user: User, role_name: Optional[str] = None) -> dict:
    assigned_role = role_name if role_name is not None else (user.roles[0].name if user.roles else None)
    return {
        "id": user.id,
        "fio": user.fio,
        "email": user.email,
        "stack_id": user.stack_id,
        "grade_id": user.grade_id,
        "expert_id": user.expert_id,
        "expert_name": user.expert.fio if user.expert else None,
        "position": user.position,
        "start_date": user.start_date,
        "role": assigned_role,
        "stack": user.stack.name if user.stack else None,
        "grade": user.grade.name if user.grade else None,
        "is_active": user.is_active,
    }


# ============================================================================
# 1. СОЗДАНИЕ ПОЛЬЗОВАТЕЛЯ (Только Администратор)
# ============================================================================
@router.post(
    "/",
    response_model=UserSchema,
    status_code=status.HTTP_201_CREATED,
    summary="Создать пользователя (только Администратор)",
)
def create_user(
    user_data: CreateUserSchema,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles("Администратор")),
):
    # Проверка уникальности email
    existing_user = db.query(User).filter(User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Пользователь с таким email уже существует",
        )

    # Валидация существования стека и грейда (защита от ошибки 500)
    if user_data.stack_id is not None:
        if not db.query(Stack).filter(Stack.id == user_data.stack_id).first():
            raise HTTPException(status_code=404, detail="Указанный стек/направление не найден")

    if user_data.grade_id is not None:
        if not db.query(Grade).filter(Grade.id == user_data.grade_id).first():
            raise HTTPException(status_code=404, detail="Указанный грейд не найден")

    _validate_expert_assignment(db, user_data.expert_id, user_data.role_name)

    new_user = User(
        expert_id=user_data.expert_id,
        fio=user_data.fio,
        email=user_data.email,
        password=hash_password(user_data.password),
        position=user_data.position,
        start_date=user_data.start_date,
        stack_id=user_data.stack_id,
        grade_id=user_data.grade_id,
        is_active=True,
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    role = db.query(Role).filter(Role.name == user_data.role_name).first()
    if not role:
        role = Role(name=user_data.role_name)
        db.add(role)
        db.flush()

    db.add(UserRole(user_id=new_user.id, role_id=role.id))
    db.commit()
    db.refresh(new_user)
    assigned_role_name = role.name

    return _user_response(new_user, assigned_role_name)


# ============================================================================
# 2. СПИСОК ВСЕХ ПОЛЬЗОВАТЕЛЕЙ (Администратор и Эксперт)
# ============================================================================
@router.get(
    "/",
    response_model=List[UserSchema],
    summary="Список всех пользователей (Администратор и Эксперт)",
)
def get_all_users(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Администратор", "Эксперт")),
):
    users = db.query(User).all()
    result = []
    for u in users:
        result.append(_user_response(u))
    return result


@router.get(
    "/stacks",
    summary="Список стеков для назначения сотрудникам",
)
def get_stacks(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Администратор")),
):
    return [
        {"id": stack.id, "name": stack.name}
        for stack in db.query(Stack).order_by(Stack.name).all()
    ]

# ============================================================================
# 3. КАРТОЧКА ПОЛЬЗОВАТЕЛЯ ПО ID (Своя или для Администратора/Эксперта)
# ============================================================================
@router.get(
    "/{user_id}",
    response_model=UserSchema,
    summary="Карточка пользователя по ID",
)
def get_user_by_id(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    verify_user_access(target_user_id=user_id, current_user=current_user)

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    return _user_response(user)


# ============================================================================
# 4. РЕДАКТИРОВАНИЕ ПРОФИЛЯ ПОЛЬЗОВАТЕЛЯ (Администратор и Эксперт)
# ============================================================================
@router.patch(
    "/{user_id}",
    response_model=UserSchema,
    summary="Изменить профиль пользователя (должность, стек, грейд, роль)",
)
def update_user_profile(
    user_id: int,
    payload: UpdateUserSchema,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Администратор", "Эксперт")),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    target_role = payload.role_name or (user.roles[0].name if user.roles else None)

    if "expert_id" in payload.model_fields_set:
        if not any(role.name == "Администратор" for role in current_user.roles):
            raise HTTPException(status_code=403, detail="Только администратор может назначать эксперта")
        _validate_expert_assignment(db, payload.expert_id, target_role, user.id)
        user.expert_id = payload.expert_id
    if payload.role_name is not None and payload.role_name != "Сотрудник":
        user.expert_id = None

    # Валидация внешних ключей
    if payload.stack_id is not None:
        if not db.query(Stack).filter(Stack.id == payload.stack_id).first():
            raise HTTPException(status_code=404, detail="Указанный стек/направление не найден")

    if payload.grade_id is not None:
        if not db.query(Grade).filter(Grade.id == payload.grade_id).first():
            raise HTTPException(status_code=404, detail="Указанный грейд не найден")

    if payload.fio is not None:
        user.fio = payload.fio
    if payload.position is not None:
        user.position = payload.position
    if payload.start_date is not None:
        user.start_date = payload.start_date
    if payload.stack_id is not None:
        user.stack_id = payload.stack_id
    if payload.grade_id is not None:
        user.grade_id = payload.grade_id

    # 🛡️ ЗАЩИТА: Менять роль пользователя разрешено ТОЛЬКО Администратору!
    if payload.role_name is not None:
        current_roles = [r.name for r in current_user.roles]
        if "Администратор" not in current_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Только администратор имеет право изменять роли пользователей",
            )

        # Защита последнего администратора от понижения в правах
        if payload.role_name != "Администратор" and _check_last_active_admin(user, db):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Нельзя снять права с последнего активного администратора",
            )

        role = db.query(Role).filter(Role.name == payload.role_name).first()
        if not role:
            role = Role(name=payload.role_name)
            db.add(role)
            db.commit()
            db.refresh(role)

        # Переназначаем роль
        db.query(UserRole).filter(UserRole.user_id == user.id).delete()
        db.add(UserRole(user_id=user.id, role_id=role.id))

    if payload.stack_id is not None and target_role == "Сотрудник":
        _sync_employee_programs(db, user, user.stack_id, current_user.id)

    db.commit()
    db.refresh(user)
    return _user_response(user)


# ============================================================================
# 5. БЛОКИРОВКА ПОЛЬЗОВАТЕЛЯ (Только Администратор)
# ============================================================================
@router.post(
    "/{user_id}/block",
    response_model=UserSchema,
    summary="Заблокировать пользователя (только Администратор)",
)
def block_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles("Администратор")),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    # Защита от блокировки самого себя
    if user.id == admin_user.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Вы не можете заблокировать самого себя",
        )

    # Защита последнего активного администратора
    if _check_last_active_admin(user, db):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Нельзя заблокировать последнего активного администратора системы",
        )

    user.is_active = False
    db.commit()
    db.refresh(user)

    return _user_response(user)


@router.post(
    "/{user_id}/unblock",
    response_model=UserSchema,
    summary="Разблокировать пользователя (только Администратор)",
)
def unblock_user(
    user_id: int,
    db: Session = Depends(get_db),
    admin_user: User = Depends(require_roles("Администратор")),
):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    user.is_active = True
    db.commit()
    db.refresh(user)

    return _user_response(user)


# ============================================================================
# 6. ПРОСМОТР НАЗНАЧЕННЫХ ПРОГРАММ СОТРУДНИКА
# ============================================================================
@router.get(
    "/{user_id}/programs",
    summary="Программы сотрудника по его ID",
)
def get_user_programs(
    user_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    verify_user_access(target_user_id=user_id, current_user=current_user)

    user_progs = db.query(UserProgram).filter(UserProgram.user_id == user_id).all()
    result = []
    for up in user_progs:
        prog = db.query(LearningProgram).filter(LearningProgram.id == up.program_id).first()
        if prog:
            result.append({
                "id": prog.id,
                "name": prog.name,
                "description": prog.description,
                "status": up.status,
                "assigned_at": up.assigned_at,
            })
    return result


# ============================================================================
# 7. НАЗНАЧЕНИЕ ПРОГРАММЫ СОТРУДНИКУ (Администратор и Эксперт)
# ============================================================================
@router.post(
    "/{user_id}/programs",
    status_code=status.HTTP_201_CREATED,
    summary="Назначить программу сотруднику (COMP-26)",
)
def assign_program_to_user(
    user_id: int,
    payload: AssignProgramRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles("Администратор", "Эксперт")),
):
    # 1. Проверяем существование пользователя
    target_user = db.query(User).filter(User.id == user_id).first()
    if not target_user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")

    # 2. Строгая проверка роли: назначать можно только Сотруднику
    target_roles = [r.name for r in target_user.roles]
    if "Сотрудник" not in target_roles:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Программу обучения можно назначать только пользователям с ролью 'Сотрудник'",
        )

    # 3. Проверяем существование программы
    program = db.query(LearningProgram).filter(LearningProgram.id == payload.program_id).first()
    if not program:
        raise HTTPException(status_code=404, detail="Программа обучения не найдена")

    # 4. Проверка на дубликат (по ТЗ: 409 Conflict)
    existing = db.query(UserProgram).filter(
        UserProgram.user_id == user_id,
        UserProgram.program_id == payload.program_id,
    ).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Эта программа уже назначена данному сотруднику",
        )

    # 5. Создаем запись о назначении
    assignment = UserProgram(
        user_id=user_id,
        program_id=payload.program_id,
        status="assigned",
        assigned_by=current_user.id,
        assigned_at=datetime.utcnow(),
    )
    db.add(assignment)
    db.commit()

    return {
        "status": "assigned",
        "user_id": user_id,
        "program_id": payload.program_id,
        "assigned_by": current_user.id,
        "assigned_at": assignment.assigned_at,
    }
