"use client";

import { logOut } from "@/app/contents/actions";
import { saveUsage } from "@/lib/usage";

export function LogOutButton() {
  return (
    <form
      action={async () => {
        await saveUsage(); // needs the session, so before it ends
        await logOut();
      }}
    >
      <button>Log out</button>
    </form>
  );
}
