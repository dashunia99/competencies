"""Persist the technical expert assigned to an employee.

Revision ID: 2f6d3a9c8b10
Revises: c45a9a8b7d10
"""
from alembic import op
import sqlalchemy as sa


revision = '2f6d3a9c8b10'
down_revision = 'c45a9a8b7d10'
branch_labels = None
depends_on = None


def upgrade():
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    columns = {col['name'] for col in inspector.get_columns('users')}
    fks = {fk['name'] for fk in inspector.get_foreign_keys('users')}
    indexes = {idx['name'] for idx in inspector.get_indexes('users')}

    need_column = 'expert_id' not in columns
    need_fk = 'fk_users_expert_id_users' not in fks
    need_index = 'ix_users_expert_id' not in indexes

    if not (need_column or need_fk or need_index):
        return

    with op.batch_alter_table('users') as batch:
        if need_column:
            batch.add_column(sa.Column('expert_id', sa.Integer(), nullable=True))
        if need_fk:
            batch.create_foreign_key(
                'fk_users_expert_id_users',
                'users',
                ['expert_id'],
                ['id'],
                ondelete='SET NULL',
            )
        if need_index:
            batch.create_index('ix_users_expert_id', ['expert_id'])


def downgrade():
    bind = op.get_bind()
    inspector = sa.inspect(bind)

    indexes = {idx['name'] for idx in inspector.get_indexes('users')}
    if 'ix_users_expert_id' in indexes:
        with op.batch_alter_table('users') as batch:
            batch.drop_index('ix_users_expert_id')