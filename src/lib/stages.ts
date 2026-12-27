import type { SupabaseClient } from "@supabase/supabase-js";
import { notFound, redirect } from "next/navigation";
import { PASS_RATIO, SKILLS, STAGES, testExerciseId, type Stage } from "@/content/stages";
import { requireAgent } from "@/lib/agent";

/** The highest stage the user may open: all tests of every stage before it are passed. */
export async function getUnlockedStage(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("practice_attempts")
    .select("exercise_id, score, max_score")
    .is("question_id", null)
    .in(
      "exercise_id",
      STAGES.flatMap((stage) => SKILLS.map((skill) => testExerciseId(stage, skill))),
    );
  if (error) throw error;

  const passed = new Set(
    data
      .filter((row) => row.max_score && row.score / row.max_score >= PASS_RATIO)
      .map((row) => row.exercise_id),
  );
  const isPassed = (stage: Stage) =>
    SKILLS.every((skill) => passed.has(testExerciseId(stage, skill)));
  return STAGES.find((stage) => !isPassed(stage)) ?? STAGES.length;
}

/**
 * The stage in the address, for the pages inside it. Checks the lock here too,
 * so typing the address doesn't open a locked stage.
 */
export async function requireStage(id: string) {
  const stage = STAGES.find((number) => String(number) === id);
  if (!stage) notFound();

  const agent = await requireAgent();
  if (stage > (await getUnlockedStage(agent.supabase))) redirect("/contents");
  return { ...agent, stage };
}
