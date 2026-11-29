"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@pratham7711/ui";
import { Banner, type BannerTone } from "@/components/ds/Banner";
import { Field } from "@/components/ds/Field";
import { AuthBrand } from "./AuthBrand";

export type AuthAudience = "agency" | "creator";

export type AuthPitch = {
  audience: AuthAudience;
  eyebrow: string;
  title: ReactNode;
  steps: string[];
};

const OTHER_DOOR: Record<AuthAudience, { href: string; label: string }> = {
  agency: { href: "/portal/login", label: "Creator sign in" },
  creator: { href: "/login", label: "Agency sign in" },
};

function AuthPitchBlock({ pitch }: { pitch: AuthPitch }) {
  return (
    <aside className="cc-auth-pitch" data-hue={pitch.audience === "agency" ? "violet" : "amber"}>
      <span className="mb-who mb-who-lg" data-side={pitch.audience}>
        {pitch.eyebrow}
      </span>
      <p className="cc-auth-pitch__title">{pitch.title}</p>
      <ol className="mx-steps cc-auth-pitch__steps">
        {pitch.steps.map((step) => (
          <li key={step} className="mx-step">
            {step}
          </li>
        ))}
      </ol>
    </aside>
  );
}

function AuthBackdrop({ pitch, children }: { pitch?: AuthPitch; children: ReactNode }) {
  const door = pitch ? OTHER_DOOR[pitch.audience] : null;
  return (
    <div className="cc-auth mb-page" data-pitch={pitch ? "" : undefined}>
      <header className="cc-auth__bar">
        <AuthBrand />
        {door ? (
          <Link href={door.href} className="cc-auth__door">
            {door.label}
          </Link>
        ) : null}
      </header>
      <div className="cc-auth__body">
        {pitch ? <AuthPitchBlock pitch={pitch} /> : null}
        <div className="cc-auth__main">{children}</div>
      </div>
    </div>
  );
}

export function AuthShell({
  title,
  subtitle,
  icon,
  children,
  footer,
  below,
  pitch,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  below?: ReactNode;
  pitch?: AuthPitch;
}) {
  return (
    <AuthBackdrop pitch={pitch}>
      <div className="cc-auth__panel">
        <div className="cc-auth__card">
          <header className="cc-auth__head">
            {icon ? (
              <span className="cc-auth__icon" aria-hidden="true">
                {icon}
              </span>
            ) : null}
            <h1 className="cc-auth__title">{title}</h1>
            {subtitle ? <p className="cc-auth__sub">{subtitle}</p> : null}
          </header>
          {children}
          {footer ? <p className="cc-auth__foot">{footer}</p> : null}
        </div>
        {below ? <div className="cc-auth__below">{below}</div> : null}
      </div>
    </AuthBackdrop>
  );
}

export function AuthFrame({
  children,
  below,
  pitch,
}: {
  children: ReactNode;
  below?: ReactNode;
  pitch?: AuthPitch;
}) {
  return (
    <AuthBackdrop pitch={pitch}>
      <div className="cc-auth__panel">
        <div className="cc-auth__card">{children}</div>
        {below ? <div className="cc-auth__below">{below}</div> : null}
      </div>
    </AuthBackdrop>
  );
}

/** A notice inside the auth card: the in-card banner, so tone and inset match the app's. */
export function AuthNotice({
  tone,
  role,
  children,
}: {
  tone: BannerTone;
  role?: "status" | "alert";
  children: ReactNode;
}) {
  return (
    <Banner tone={tone} placement="inline" role={role ?? (tone === "danger" ? "alert" : "status")} className="cc-auth__notice">
      {children}
    </Banner>
  );
}

/** The form body: fields 16px apart, the submit full width. */
export function AuthForm({
  onSubmit,
  noValidate,
  children,
}: {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  /** For a page that checks its own fields; otherwise the browser's required check runs. */
  noValidate?: boolean;
  children: ReactNode;
}) {
  return (
    <form className="cc-auth__form" onSubmit={onSubmit} noValidate={noValidate}>
      {children}
    </form>
  );
}

/**
 * A required password field with a show/hide button over its right end. The
 * button sits beside the Field rather than inside the input's icon slot,
 * because that slot is aria-hidden and a control in it would be unreachable.
 */
export function PasswordField({
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
  helper,
  error,
  id,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  autoComplete: "current-password" | "new-password";
  helper?: ReactNode;
  error?: ReactNode;
  id?: string;
  disabled?: boolean;
}) {
  const [shown, setShown] = useState(false);
  return (
    <div className="cc-auth__password" data-noted={helper || error ? true : undefined}>
      <Field label={label} required helper={helper} error={error} id={id}>
        <Input
          id={id}
          type={shown ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete={autoComplete}
          disabled={disabled}
        />
      </Field>
      <button
        type="button"
        className="cc-auth__reveal"
        onClick={() => setShown((v) => !v)}
        aria-label={shown ? "Hide password" : "Show password"}
        aria-pressed={shown}
      >
        {shown ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}
