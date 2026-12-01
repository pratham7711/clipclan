"use client";

import { useState } from "react";
import Link from "next/link";
import { LegalLinks } from "@/components/LegalLinks";
import { AuthForm, AuthNotice, AuthShell } from "@/components/auth/AuthShell";
import { CREATOR_SIGN_IN } from "@/components/auth/pitches";
import { Field } from "@/components/ds/Field";
import { Input } from "@pratham7711/ui";
import { Button } from "@/components/ds";

export default function CreatorForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch("/api/portal/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.status === 429) {
        setError("Too many attempts. Wait a minute and try again.");
        return;
      }
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Couldn't send a reset link.");
        return;
      }
      setSentTo(email.trim());
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell
      pitch={CREATOR_SIGN_IN}
      title={sentTo ? "Check your email" : "Reset your password"}
      subtitle={sentTo ? undefined : "Enter the email you signed up with and we'll send you a link."}
      footer={
        <>
          Remembered it? <Link href="/portal/login">Sign in</Link>
        </>
      }
      below={<LegalLinks />}
    >
      {error && <AuthNotice tone="danger">{error}</AuthNotice>}
      {sentTo ? (
        <p className="cc-auth__sub" style={{ margin: 0 }}>
          If a creator account uses <strong>{sentTo}</strong>, a reset link is on its way. It works for one hour.
          Nothing after a few minutes? Check spam, or try again.
        </p>
      ) : (
        <AuthForm onSubmit={submit}>
          <Field label="Email" required>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="creator@example.com"
              autoComplete="username"
              spellCheck={false}
            />
          </Field>
          <Button type="submit" variant="primary" fullWidth loading={busy}>
            Send reset link
          </Button>
        </AuthForm>
      )}
    </AuthShell>
  );
}
