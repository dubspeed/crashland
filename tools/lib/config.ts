// Constants and enums of the planning tool: statuses, roles, limits, required sections.
// Change budgets and limits here only.

export const PRD_STATUS = ['draft', 'approved', 'in-progress', 'done', 'dropped'] as const;
export const TASK_STATUS = ['draft', 'ready', 'in-progress', 'review', 'done', 'blocked', 'dropped'] as const;
export const SIZES = ['S', 'M'] as const;
export const ROLES = ['coder-small', 'coder', 'planner'] as const;
/** 1 is the highest. */
export const PRIORITIES = ['1', '2', '3', '4', '5'] as const;
/** Ids have four digits: T-0001 to T-9999, PRD-0001 to PRD-9999. */
export const MAX_ID = 9999;

/** Max summed line count of a task's `context` files, per role. No entry = no limit. */
export const CONTEXT_BUDGET: Record<string, number> = { 'coder-small': 1200, coder: 2500 };
export const MAX_CONTEXT_FILES = 8;

/** Statuses whose body and verify commands must be complete. */
export const COMPLETE_TASK_STATUS: readonly string[] = ['ready', 'in-progress', 'review', 'done', 'blocked'];
export const COMPLETE_PRD_STATUS: readonly string[] = ['approved', 'in-progress', 'done'];
/** Task statuses that mean work may happen; their PRD must be in one of COMPLETE_PRD_STATUS (approved or later). */
export const WORK_TASK_STATUS: readonly string[] = ['ready', 'in-progress', 'review'];
/** Open task statuses: such a task must not depend on a dropped one, it could never start. */
export const OPEN_TASK_STATUS: readonly string[] = ['draft', 'ready', 'in-progress', 'review'];
/** Closed tasks: their context paths may since have moved, so they are not re-checked. */
export const CLOSED_STATUS: readonly string[] = ['done', 'dropped'];

/** Sections that need content (not only comments) once the item is complete. */
export const TASK_FILLED = ['Goal', 'Steps', 'Acceptance criteria', 'Out of scope'];
export const TASK_PRESENT = ['Notes/handoff'];
export const PRD_FILLED = ['Problem', 'Goals', 'Non-goals', 'Player-facing behaviour', 'Acceptance criteria'];
export const PRD_PRESENT = ['Open questions', 'Task breakdown'];

export const TASK_LIST_FIELDS = ['depends_on', 'context', 'touches', 'verify'];
export const PRD_LIST_FIELDS = ['gdd'];
export const TASK_FIELDS = ['id', 'title', 'prd', 'status', 'priority', 'size', 'role', ...TASK_LIST_FIELDS, 'created', 'updated'];
export const PRD_FIELDS = ['id', 'title', 'status', 'created', 'updated', ...PRD_LIST_FIELDS];
