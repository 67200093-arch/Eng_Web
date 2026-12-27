import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logOut } from "@/app/contents/actions";
import { requireAgent } from "@/lib/agent";

export const metadata: Metadata = { title: "Profile | English Book" };

async function Profile() {
  const { codename, email } = await requireAgent();

  return (
    <div className="note">
      <div className="note__paper">
        <h1>
          {codename}
          <small>{email}</small>
        </h1>
        <form action={logOut}>
          <button className="signature">Log out</button>
        </form>
        <Link className="note__back" href="/contents">
          Back to the board
        </Link>
      </div>
    </div>
  );
}

/** Placeholder until its design is ready. */
export default function ProfilePage() {
  return (
    <main className="board">
      <Suspense>
        <Profile />
      </Suspense>
    </main>
  );
}
