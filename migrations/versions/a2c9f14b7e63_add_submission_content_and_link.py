"""add content and link to submissions

Revision ID: a2c9f14b7e63
Revises: 6e2a8f4c1b90
Create Date: 2026-11-19

"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a2c9f14b7e63"
down_revision: Union[str, Sequence[str], None] = "6e2a8f4c1b90"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column("submissions", sa.Column("content", sa.Text(), nullable=True))
    op.add_column("submissions", sa.Column("link", sa.String(length=512), nullable=True))


def downgrade() -> None:
    op.drop_column("submissions", "link")
    op.drop_column("submissions", "content")
