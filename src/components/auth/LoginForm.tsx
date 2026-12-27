"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useOpenBook } from "@/components/animations/DeskScene";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getCodename } from "@/lib/supabase/profile";
import { authErrorMessage, NOT_CONFIGURED } from "./authErrors";
import { Field } from "./Field";
import { FormMessage, type Message } from "./FormMessage";

export function LoginForm() {
  const openBook = useOpenBook();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);

  // Next.js can keep this page hidden instead of unmounting it, so make the
  // button work again for the next visit.
  useEffect(() => () => setPending(false), []);

  async function logIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    if (!isSupabaseConfigured) return setMessage({ kind: "error", text: NOT_CONFIGURED });

    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage(null);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: String(form.get("email")).trim(),
        password: String(form.get("password")),
      });
      if (error) throw error;
      // Stays pending while the desk animates away.
      openBook((await getCodename(supabase)) ? "/contents" : "/codename");
    } catch (error) {
      setMessage({ kind: "error", text: authErrorMessage(error) });
      setPending(false);
    }
  }

  return (
    <form className="auth-form auth-form--login" onSubmit={logIn} aria-busy={pending}>
      <h1>Login</h1>
      <Field label="Gmail" name="email" type="email" autoComplete="username" />
      <Field label="password" name="password" type="password" autoComplete="current-password" />
      <FormMessage message={message} />
      <button className="signature" disabled={pending}>
        {pending ? "Opening" : "Login"}
      </button>
      <p className="auth-form__switch">
        No account? <Link href="/signup">Sign up</Link>
      </p>
    </form>
  );
}
