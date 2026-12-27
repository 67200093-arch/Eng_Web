"use client";

import Link from "next/link";
import { useState } from "react";
import { useOpenBook } from "@/components/animations/DeskScene";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { authErrorMessage, NOT_CONFIGURED } from "./authErrors";
import { Field } from "./Field";
import { FormMessage, type Message } from "./FormMessage";

export function SignupForm() {
  const openBook = useOpenBook();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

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
          // The trigger in supabase/schema.sql copies this into profiles.
          data: { display_name: String(form.get("username")).trim() },
          emailRedirectTo: `${window.location.origin}/auth/confirm`,
        },
      });
      if (error) throw error;
      if (data.session) return openBook(); // email confirmation is off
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
      <Field label="username" name="username" autoComplete="nickname" maxLength={80} pattern=".*\S.*" />
      <Field label="Gmail" name="email" type="email" autoComplete="username" />
      <Field label="password" name="password" type="password" autoComplete="new-password" minLength={8} />
      <Field label="confirm password" name="confirm" type="password" autoComplete="new-password" />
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
