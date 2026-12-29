/** For `resetOptions`: typed text stays, and stays unsaved, when the course is loaded again. */
export const KEEP_TYPED = { keepDirty: true, keepDirtyValues: true };

/** For `reset` after saving, which would otherwise follow `resetOptions`. */
export const REPLACE_TYPED = { keepDirty: false, keepDirtyValues: false };
