import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogOutButton } from "@/components/LogOutButton";
import { ProfileSheet } from "@/components/ProfileSheet";
import { requireAgent } from "@/lib/agent";
import { getUsageSeconds } from "@/lib/supabase/profile";

export const metadata: Metadata = { title: "Profile | English Book" };

async function Profile() {
  const { supabase, codename, email } = await requireAgent();
  const usageSeconds = await getUsageSeconds(supabase);

  return (
    <>
      <p className="agent-name" data-long={codename.length > 12 || undefined}>
        {codename}
      </p>
      <div className="sheet">
        <div className="sheet__front">
          <ProfileSheet codename={codename} email={email} usageSeconds={usageSeconds} />
        </div>
      </div>
      <div className="desk__clip" />
    </>
  );
}

export default function ProfilePage() {
  return (
    <main className="desk-root">
      <div className="desk-root__backdrop" />
      <div className="desk-stage" data-scene="profile">
        <div className="desk">
          <Suspense>
            <Profile />
          </Suspense>
        </div>
        <nav className="profile-links">
          <Link href="/contents">Back to the board</Link>
          <LogOutButton />
        </nav>
      </div>
    </main>
  );
}
