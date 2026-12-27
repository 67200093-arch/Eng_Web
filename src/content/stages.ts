/** The stages on the case board, in the order they unlock. */
export const STAGES = [1, 2, 3] as const;
export type Stage = (typeof STAGES)[number];

/** Every stage has one test of each kind. */
export const SKILLS = ["reading", "listening", "writing"] as const;
export type Skill = (typeof SKILLS)[number];

export const SKILL_NAMES: Record<Skill, string> = {
  reading: "Reading",
  listening: "Listening",
  writing: "Writing",
};

/** Share of the points needed to pass a test. */
export const PASS_RATIO = 0.6;

/**
 * Finishing a test saves one practice_attempts row with this exercise_id, no
 * question_id, and the score and max_score of the whole test.
 */
export const testExerciseId = (stage: Stage, skill: Skill) => `stage-${stage}-${skill}`;
