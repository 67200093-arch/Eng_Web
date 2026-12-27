import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { CodenameForm } from "@/components/auth/CodenameForm";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCodename } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Your codename | English Book" };

/** Only for users who haven't chosen a name yet. */
async function FirstVisit() {
  await connection();
  if (!isSupabaseConfigured) redirect("/");
  if (await getCodename(await createClient())) redirect("/contents");
  return <CodenameForm />;
}

export default function CodenamePage() {
  return (
    <main className="board">
      <Suspense>
        <FirstVisit />
      </Suspense>
    </main>
  );
}
