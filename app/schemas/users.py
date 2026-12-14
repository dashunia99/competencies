from datetime import date
from typing import Literal, Optional
from pydantic import BaseModel, EmailStr, Field


# 1. Принимаем все поля по ТЗ COMP-17
class CreateUserSchema(BaseModel):
    expert_id: Optional[int] = Field(default=None, gt=0)
    fio: str
    email: EmailStr
    password: str
    position: Optional[str] = None      # Должность
    start_date: Optional[date] = None   # Дата начала работы (формат YYYY-MM-DD)
    stack_id: Optional[int] = None      # ID стека
    grade_id: Optional[int] = None      # ID грейда
    expert_id: Optional[int] = None     # Закрепленный эксперт
    role_name: Literal["Сотрудник", "Эксперт", "Администратор"]


# 2. Отдаем расширенный профиль по ТЗ COMP-17
class UserSchema(BaseModel):
    expert_id: Optional[int] = None
    expert_name: Optional[str] = None
    id: int
    fio: str
    email: str
    stack_id: Optional[int] = None
    grade_id: Optional[int] = None
    expert_id: Optional[int] = None
    expert_name: Optional[str] = None
    position: Optional[str] = None      # Должность
    start_date: Optional[date] = None   # Дата начала работы
    role: Optional[str] = None
    stack: Optional[str] = None
    grade: Optional[str] = None
    is_active: bool

    class Config:
        from_attributes = True


# Синоним для совместимости
UserMeSchema = UserSchema

class UpdateUserSchema(BaseModel):
    expert_id: Optional[int] = Field(default=None, gt=0)
    fio: Optional[str] = None
    position: Optional[str] = None
    start_date: Optional[date] = None
    stack_id: Optional[int] = None      # Изменение направления
    grade_id: Optional[int] = None      # Изменение грейда
    expert_id: Optional[int] = None     # Закрепленный эксперт; null снимает назначение
    role_name: Optional[Literal["Сотрудник", "Эксперт", "Администратор"]] = None