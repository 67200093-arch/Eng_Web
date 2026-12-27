"use client";

import { useState, type ComponentProps } from "react";

type FieldProps = Omit<ComponentProps<"input">, "placeholder"> & { label: string };

/** One dotted line on the login sheet. Password fields get the eye button. */
export function Field({ label, type = "text", ...input }: FieldProps) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="field">
      <input
        {...input}
        type={isPassword && visible ? "text" : type}
        aria-label={label}
        placeholder={label}
        required
      />
      {isPassword && (
        <button
          type="button"
          className="field__eye"
          aria-label={`Show ${label}`}
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          <svg viewBox="0 0 62 42" aria-hidden>
            <path d="M0 21C9 7 19 0 31 0s22 7 31 21c-9 14-19 21-31 21S9 35 0 21Z" />
            <circle cx="31" cy="21" r="13.5" fill="var(--paper)" />
            <circle cx="31" cy="21" r="7" />
            <circle cx="34" cy="18" r="2.4" fill="var(--paper)" />
            {visible && <path d="M10 40 52 2" stroke="var(--paper)" strokeWidth="9" />}
            {visible && <path d="M10 40 52 2" stroke="currentColor" strokeWidth="4" />}
          </svg>
        </button>
      )}
    </div>
  );
}
