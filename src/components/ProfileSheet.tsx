"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { changeCodename } from "@/app/codename/actions";
import { MAX_CODENAME_LENGTH } from "@/app/codename/limits";
import { createClient } from "@/lib/supabase/client";
import { usageStore } from "@/lib/usage";
import { authErrorMessage } from "./auth/authErrors";
import { Field } from "./auth/Field";
import { FormMessage, type Message } from "./auth/FormMessage";

const ROWS = ["Codename", "Gmail", "Password"] as const;
type Row = (typeof ROWS)[number];

type ProfileSheetProps = { codename: string; email: string; usageSeconds: number };

/** The page of the file with the pencils. A pencil swaps it for a form. */
export function ProfileSheet({ codename, email, usageSeconds }: ProfileSheetProps) {
  const [editing, setEditing] = useState<Row | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  if (editing) {
    return (
      <EditForm
        row={editing}
        codename={codename}
        email={email}
        onClose={(text) => {
          setEditing(null);
          setMessage(text ? { kind: "info", text } : null);
        }}
      />
    );
  }

  return (
    <div className="profile-sheet">
      <h1>Profile</h1>
      {ROWS.map((row) => (
        <button key={row} type="button" aria-label={`Change ${row}`} onClick={() => setEditing(row)}>
          {row}
          <svg viewBox="3 3 18 18" aria-hidden>
            <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25ZM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83Z" />
          </svg>
        </button>
      ))}
      <h2>Usage Time</h2>
      <UsageTime initial={usageSeconds} />
      <FormMessage message={message} />
    </div>
  );
}

/** Keeps counting while the page is open. */
function UsageTime({ initial }: { initial: number }) {
  const { saved, unsaved } = useSyncExternalStore(
    usageStore.subscribe,
    usageStore.get,
    usageStore.getOnServer,
  );
  const seconds = Math.floor((saved ?? initial) + unsaved);
  const parts = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return <time>{parts.map((part) => String(part).padStart(2, "0")).join(":")}</time>;
}

type EditFormProps = {
  row: Row;
  codename: string;
  email: string;
  onClose: (message?: string) => void;
};

function EditForm({ row, codename, email, onClose }: EditFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Returns what to tell the user. Throws Supabase's own errors. */
  async function save(form: FormData): Promise<Message> {
    if (row === "Codename") {
      const state = await changeCodename(form);
      return state ? { kind: "error", text: state.error } : { kind: "info", text: "Codename changed." };
    }

    const { auth } = createClient();

    if (row === "Gmail") {
      const newEmail = String(form.get("email")).trim().toLowerCase();
      if (newEmail === email) return { kind: "error", text: "That is already your Gmail." };
      const { data, error } = await auth.updateUser({ email: newEmail });
      if (error) throw error;
      if (data.user.email !== newEmail) {
        return { kind: "info", text: "Check your Gmail for a link." }; // confirmation is on
      }
      await auth.refreshSession(); // the current token still carries the old address
      return { kind: "info", text: "Gmail changed." };
    }

    const check = await auth.signInWithPassword({ email, password: String(form.get("current")) });
    if (check.error?.code === "invalid_credentials") {
      return { kind: "error", text: "The current password is wrong." };
    }
    if (check.error) throw check.error;
    const { error } = await auth.updateUser({ password: String(form.get("password")) });
    if (error) throw error;
    return { kind: "info", text: "Password changed." };
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(null);
    try {
      const result = await save(form);
      if (result.kind === "info") {
        router.refresh();
        return onClose(result.text);
      }
      setError(result.text);
    } catch (error) {
      setError(authErrorMessage(error));
    }
    setPending(false);
  }

  return (
    <form
      className="auth-form auth-form--login auth-form--edit"
      onSubmit={submit}
      aria-busy={pending}
    >
      <h1>{row}</h1>
      {row === "Codename" && (
        <Field
          label="codename"
          name="codename"
          autoComplete="nickname"
          defaultValue={codename}
          maxLength={MAX_CODENAME_LENGTH}
          autoFocus
        />
      )}
      {row === "Gmail" && (
        <Field label="gmail" name="email" type="email" autoComplete="email" defaultValue={email} autoFocus />
      )}
      {row === "Password" && (
        <>
          <Field
            label="current"
            name="current"
            type="password"
            autoComplete="current-password"
            autoFocus
          />
          <Field
            label="new"
            name="password"
            type="password"
            autoComplete="new-password"
            minLength={8}
          />
        </>
      )}
      <FormMessage message={error ? { kind: "error", text: error } : null} />
      <button className="signature" disabled={pending}>
        {pending ? "Signing" : "Confirm"}
      </button>
      <div className="auth-form__switch">
        <button type="button" onClick={() => onClose()}>
          Cancel
        </button>
      </div>
    </form>
  );
}
