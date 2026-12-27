"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

export type Message = { kind: "error" | "info"; text: string };

export function FormMessage({ message }: { message: Message | null }) {
  const reduceMotion = useReducedMotion();

  return (
    <div className="form-message" role="status">
      <AnimatePresence mode="wait">
        {message && (
          <motion.p
            key={message.text}
            data-kind={message.kind}
            initial={{ opacity: 0, y: reduceMotion ? 0 : -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {message.text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
