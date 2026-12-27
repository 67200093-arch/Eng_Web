"use client";

import Link from "next/link";
import { useEffect, useState, type ComponentProps } from "react";
import { useOpenBook } from "@/components/animations/DeskScene";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { authErrorMessage, NOT_CONFIGURED } from "./authErrors";
import { FormMessage, type Message } from "./FormMessage";

function LabelledField({ label, ...input }: { label: string } & ComponentProps<"input">) {
  return (
    <label className="labelled-field">
      <span>{label}</span>
      <input {...input} required />
    </label>
  );
}

export function SignupForm() {
  const openBook = useOpenBook();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  // Next.js can keep this page hidden instead of unmounting it, so make the
  // button work again for the next visit.
  useEffect(() => () => setPending(false), []);

  async function signUp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password !== form.get("confirm")) {
      return setMessage({ kind: "error", text: "The passwords don't match." });
    }
    if (!isSupabaseConfigured) return setMessage({ kind: "error", text: NOT_CONFIGURED });

    setPending(true);
    setMessage(null);

    try {
      const { data, error } = await createClient().auth.signUp({
        email: String(form.get("email")).trim(),
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/confirm`,
        },
      });
      if (error) throw error;
      if (data.session) return openBook("/codename"); // email confirmation is off
      // Also shown for an address that already has an account, so nobody can
      // use this form to find out who is registered.
      setMessage({ kind: "info", text: "Check your Gmail for a link." });
    } catch (error) {
      setMessage({ kind: "error", text: authErrorMessage(error) });
    }
    setPending(false);
  }

  return (
    <form className="auth-form auth-form--signup" onSubmit={signUp} aria-busy={pending}>
      <h1>Sign up</h1>
      <p className="case-note">
        The truth is a solvent that can dissolve everything in the world, so it can never keep a
        solid form... I already have the evidence to prove it, but as this story is nearing its
        end, I will say no more. Go and find it yourself, in this investigation.
      </p>
      <LabelledField label="gmail" name="email" type="email" autoComplete="username" />
      <LabelledField
        label="password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
      />
      <LabelledField
        label="confirm password"
        name="confirm"
        type="password"
        autoComplete="new-password"
      />
      <FormMessage message={message} />
      <button className="signature" disabled={pending}>
        {pending ? "Signing" : "Sign up"}
      </button>
      <p className="auth-form__switch">
        Have an account? <Link href="/">Log in</Link>
      </p>
    </form>
  );
}
