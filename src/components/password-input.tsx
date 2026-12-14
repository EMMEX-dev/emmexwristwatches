"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export function PasswordInput({
  id,
  name,
  label,
  minLength,
  autoComplete = "new-password",
}: {
  id: string;
  name: string;
  label: string;
  minLength?: number;
  autoComplete?: "current-password" | "new-password";
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="text-xs font-bold uppercase tracking-[0.12em]">
        {label}
      </label>
      <div className="relative mt-2">
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          minLength={minLength}
          autoComplete={autoComplete}
          required
          className="h-12 w-full border border-line px-4 pr-14 outline-none focus:border-gold"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex items-center gap-1 px-3 text-xs text-muted hover:text-[#111111]"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
          <span>{visible ? "Hide" : "Show"}</span>
        </button>
      </div>
    </div>
  );
}
