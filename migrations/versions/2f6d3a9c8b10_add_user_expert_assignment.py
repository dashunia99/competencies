"""Persist the technical expert assigned to an employee.

Revision ID: 2f6d3a9c8b10
Revises: a2c9f14b7e63
"""
from alembic import op
import sqlalchemy as sa

revision = '2f6d3a9c8b10'
down_revision = 'a2c9f14b7e63'
branch_labels = None
depends_on = None


def upgrade():
    with op.batch_alter_table('users') as batch:
        batch.add_column(sa.Column('expert_id', sa.Integer(), nullable=True))
        batch.create_foreign_key('fk_users_expert_id_users', 'users', ['expert_id'], ['id'], ondelete='SET NULL')
        batch.create_index('ix_users_expert_id', ['expert_id'])


def downgrade():
    with op.batch_alter_table('users') as batch:
        batch.drop_index('ix_users_expert_id')
        batch.drop_constraint('fk_users_expert_id_users', type_='foreignkey')
        batch.drop_column('expert_id')
