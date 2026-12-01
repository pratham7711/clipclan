"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LegalLinks } from "@/components/LegalLinks";
import { AuthForm, AuthNotice, AuthShell, PasswordField } from "@/components/auth/AuthShell";
import { CREATOR_SIGN_IN } from "@/components/auth/pitches";
import { Button } from "@/components/ds";

function ResetInner() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Your password needs at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Those passwords don't match.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/portal/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        setError(data?.error ?? "Couldn't reset the password.");
        return;
      }
      setDone(true);
    } catch {
      setError("Couldn't reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  };

  if (!token) {
    return (
      <AuthShell
        pitch={CREATOR_SIGN_IN}
        title="Reset link missing"
        subtitle="This page needs the link from your reset email."
        below={<LegalLinks />}
      >
        <Link href="/portal/forgot-password" style={{ textDecoration: "none" }}>
          <Button variant="primary" fullWidth>
            Send a new link
          </Button>
        </Link>
      </AuthShell>
    );
  }

  if (done) {
    return (
      <AuthShell
        pitch={CREATOR_SIGN_IN}
        title="Password updated"
        subtitle="Sign in with your new password. Any other device you were signed in on has been signed out."
        below={<LegalLinks />}
      >
        <Link href="/portal/login" style={{ textDecoration: "none" }}>
          <Button variant="primary" fullWidth>
            Sign in
          </Button>
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      pitch={CREATOR_SIGN_IN}
      title="Choose a new password"
      subtitle="At least 8 characters."
      footer={
        <>
          Link not working? <Link href="/portal/forgot-password">Send a new one</Link>
        </>
      }
      below={<LegalLinks />}
    >
      {error && <AuthNotice tone="danger">{error}</AuthNotice>}
      <AuthForm onSubmit={submit}>
        <PasswordField label="New password" value={password} onChange={setPassword} autoComplete="new-password" />
        <PasswordField label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" />
        <Button type="submit" variant="primary" fullWidth loading={busy}>
          Update password
        </Button>
      </AuthForm>
    </AuthShell>
  );
}

export default function CreatorResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetInner />
    </Suspense>
  );
}
