/** The stages on the case board, in the order they unlock. */
export const STAGES = [1, 2, 3] as const;

/** Share of the points needed to pass a stage. */
export const PASS_RATIO = 0.6;

/**
 * Finishing a stage saves one practice_attempts row with this exercise_id, no
 * question_id, and the score and max_score of the whole stage.
 */
export const stageExerciseId = (stage: number) => `stage-${stage}`;
