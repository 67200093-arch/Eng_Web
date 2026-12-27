import type { SupabaseClient } from "@supabase/supabase-js";
import { PASS_RATIO, STAGES, stageExerciseId } from "@/content/stages";

/** The highest stage the user may open: every stage before it has been passed. */
export async function getUnlockedStage(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("practice_attempts")
    .select("exercise_id, score, max_score")
    .is("question_id", null)
    .in("exercise_id", STAGES.map(stageExerciseId));
  if (error) throw error;

  const passed = new Set(
    data
      .filter((row) => row.max_score && row.score / row.max_score >= PASS_RATIO)
      .map((row) => row.exercise_id),
  );
  return STAGES.find((stage) => !passed.has(stageExerciseId(stage))) ?? STAGES.length;
}
