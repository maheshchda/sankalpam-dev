"""Drop orphaned user_work_tasks / user_task_work_logs (reverted feature).

Revision ID: drop_uwt_orphans
Revises: add_is_married
Create Date: 2026-03-31

"""
from alembic import op

revision = "drop_uwt_orphans"
down_revision = "add_is_married"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.execute("DROP TABLE IF EXISTS user_task_work_logs CASCADE")
    op.execute("DROP TABLE IF EXISTS user_work_tasks CASCADE")
    op.execute("DROP TYPE IF EXISTS worktaskstatus")


def downgrade() -> None:
    # Intentionally empty: these tables are not part of the application schema anymore.
    pass
