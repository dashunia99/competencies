"""add employee expert assignment and senior grade

Revision ID: c45a9a8b7d10
Revises: a2c9f14b7e63
Create Date: 2026-12-13

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "c45a9a8b7d10"
down_revision: Union[str, Sequence[str], None] = "a2c9f14b7e63"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("users", sa.Column("expert_id", sa.Integer(), nullable=True))
    op.create_foreign_key(
        "fk_users_expert_id_users",
        "users",
        "users",
        ["expert_id"],
        ["id"],
        ondelete="SET NULL",
    )

    for grade_name in ("Junior", "Middle", "Senior"):
        op.get_bind().execute(
            sa.text(
                "INSERT INTO grades (name) "
                "SELECT CAST(:grade_name AS VARCHAR) "
                "WHERE NOT EXISTS (SELECT 1 FROM grades WHERE name = :grade_name)"
            ),
            {"grade_name": grade_name},
        )


def downgrade() -> None:
    op.drop_constraint("fk_users_expert_id_users", "users", type_="foreignkey")
    op.drop_column("users", "expert_id")
