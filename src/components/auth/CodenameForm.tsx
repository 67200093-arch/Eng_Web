"use client";

import { useActionState, useState } from "react";
import { saveCodename } from "@/app/codename/actions";
import { MAX_CODENAME_LENGTH } from "@/app/codename/limits";
import { FormMessage } from "./FormMessage";

/** The note pinned to the board. */
export function CodenameForm() {
  const [codename, setCodename] = useState("");
  const [state, save, pending] = useActionState(saveCodename, null);

  return (
    <div className="note">
      <form className="note__paper" action={save} aria-busy={pending}>
        <h1>
          Hello, detective.
          <br />
          So, what&apos;s your codename?
        </h1>
        <label className="note__codename">
          <span aria-hidden>...</span>
          {/* The hidden copy of the text makes the input as wide as the name. */}
          <span className="note__input" data-value={codename || "username"}>
            <input
              name="codename"
              aria-label="username"
              placeholder="username"
              autoComplete="nickname"
              maxLength={MAX_CODENAME_LENGTH}
              value={codename}
              onChange={(event) => setCodename(event.target.value)}
              autoFocus
              required
            />
          </span>
          <span aria-hidden>...</span>
        </label>
        <FormMessage message={!pending && state ? { kind: "error", text: state.error } : null} />
        <button className="signature" disabled={pending} hidden={!codename.trim()}>
          {pending ? "Signing" : "Confirm"}
        </button>
      </form>
    </div>
  );
}
