-- One-time cleanup: removes tables left from an experimental work-task feature that was
-- reverted from the app. Safe to run on Supabase SQL Editor if these tables exist.
-- Order: child table first (FK), then parent, then enum type.

DROP TABLE IF EXISTS user_task_work_logs CASCADE;
DROP TABLE IF EXISTS user_work_tasks CASCADE;
DROP TYPE IF EXISTS worktaskstatus;
