from datetime import datetime

from passlib.exc import UnknownHashError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import hash_password, verify_password
from app.models.base import File, Role, Submission, User, UserRole


LEGACY_TEST_ACCOUNT_EMAILS = (
    "ui-expert@webant.ru",
    "ui-employee@webant.ru",
    "demo.admin@webant.ru",
    "demo.expert@webant.ru",
    "demo.employee@webant.ru",
    "super@webant.ru",
    "expert@webant.ru",
    "employee@webant.ru",
    "expert-flutter@webant.ru",
    "employee-flutter@webant.ru",
    "expert-android@webant.ru",
    "employee-android@webant.ru",
)


def _get_or_create_role(db: Session, role_name: str) -> Role:
    role = db.query(Role).filter(Role.name == role_name).first()
    if role is None:
        role = Role(name=role_name)
        db.add(role)
        db.flush()
    return role


def _password_matches(password: str, password_hash: str | None) -> bool:
    if not password_hash:
        return False
    try:
        return verify_password(password, password_hash)
    except (UnknownHashError, ValueError):
        return False


def _ensure_account(
    db: Session,
    email: str,
    fio: str,
    role: Role,
    password: str,
    *,
    reconcile_role: bool = False,
    activate: bool = False,
) -> User:
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        user = User(
            email=email,
            fio=fio,
            password_hash=hash_password(password),
            is_active=True,
        )
        db.add(user)
        db.flush()
        db.add(UserRole(user_id=user.id, role_id=role.id))
        return user

    if not _password_matches(password, user.password_hash):
        user.password_hash = hash_password(password)

    if activate:
        user.is_active = True

    if reconcile_role:
        role_names = {assigned_role.name for assigned_role in user.roles}
        if role_names != {role.name}:
            db.query(UserRole).filter(UserRole.user_id == user.id).delete(
                synchronize_session=False
            )
            db.add(UserRole(user_id=user.id, role_id=role.id))
            db.expire(user, ["roles"])

    return user


def _remove_legacy_test_accounts(db: Session, admin_id: int, admin_email: str) -> None:
    legacy_emails = [
        email for email in LEGACY_TEST_ACCOUNT_EMAILS
        if email.casefold() != admin_email.casefold()
    ]
    users = db.query(User).filter(User.email.in_(legacy_emails)).all()
    if not users:
        return

    user_ids = [user.id for user in users]
    submission_ids = [
        submission_id
        for (submission_id,) in db.query(Submission.id)
        .filter(Submission.user_id.in_(user_ids))
        .all()
    ]
    files_by_id = {
        file.id: file
        for file in db.query(File).filter(File.uploaded_by.in_(user_ids)).all()
    }
    if submission_ids:
        for file in db.query(File).filter(
            File.entity_type == "submission",
            File.entity_id.in_(submission_ids),
        ).all():
            files_by_id[file.id] = file

    now = datetime.utcnow()
    for file in files_by_id.values():
        file.status = "deleted"
        file.deleted_at = file.deleted_at or now
        if file.uploaded_by in user_ids:
            file.uploaded_by = admin_id

    deleted_submissions = (
        db.query(Submission)
        .filter(Submission.user_id.in_(user_ids))
        .delete(synchronize_session=False)
    )

    for user in users:
        db.delete(user)
    db.flush()
    print(
        f"Removed {len(users)} allowlisted legacy test accounts; "
        f"removed {deleted_submissions} related submissions and archived "
        f"{len(files_by_id)} related file records."
    )


def ensure_seed_accounts(db: Session) -> None:
    admin_role = _get_or_create_role(db, "Администратор")
    expert_role = _get_or_create_role(db, "Эксперт")
    employee_role = _get_or_create_role(db, "Сотрудник")

    admin = _ensure_account(
        db,
        settings.initial_admin_email,
        "Главный Администратор",
        admin_role,
        settings.initial_admin_password.get_secret_value(),
        reconcile_role=True,
        activate=True,
    )
    expert = _ensure_account(
        db,
        "e2e-expert-20261207@webant.ru",
        "E2E Эксперт",
        expert_role,
        settings.e2e_expert_password.get_secret_value(),
    )
    employee = _ensure_account(
        db,
        "e2e-employee-20261207@webant.ru",
        "E2E Сотрудник",
        employee_role,
        settings.e2e_employee_password.get_secret_value(),
    )
    db.flush()

    for user, expected_role in ((expert, expert_role), (employee, employee_role)):
        role_names = {assigned_role.name for assigned_role in user.roles}
        if role_names != {expected_role.name}:
            print(f"WARNING: {user.email} has unexpected role assignments; they were preserved.")
        if not user.is_active:
            print(f"WARNING: {user.email} is inactive; its status was preserved.")

    _remove_legacy_test_accounts(db, admin.id, settings.initial_admin_email)


def init_first_admin(db: Session) -> None:
    ensure_seed_accounts(db)
    db.commit()
