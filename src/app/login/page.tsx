"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { LogIn } from "lucide-react";
import { api, ApiError, setToken } from "@/lib/api";
import type { PlatformAdmin } from "@/lib/types";
import { LogoMark } from "@/components/logo";
import { Button, Card, ErrorBanner, Field, Input } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const { token } = await api<{ token: string; admin: PlatformAdmin }>("auth/login", { body: { email, password } });
      setToken(token);
      router.replace("/organizations");
    } catch (failure) {
      setError(failure instanceof ApiError ? failure : new ApiError("Sign-in failed.", 0));
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center text-center">
          <LogoMark className="h-12 w-12" />
          <h1 className="mt-4 text-xl font-bold tracking-tight">Clutch Platform</h1>
          <p className="mt-1 text-sm text-muted">Sign in to register and manage organizations.</p>
        </div>
        <Card className="p-6">
          <form onSubmit={submit} className="space-y-4">
            {error && !error.field("email") && <ErrorBanner message={error.message} />}
            <Field label="Email" error={error?.field("email")}>
              {(id) => <Input id={id} type="email" autoComplete="username" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!error?.field("email")} />}
            </Field>
            <Field label="Password" error={error?.field("password")}>
              {(id) => <Input id={id} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />}
            </Field>
            <Button type="submit" loading={busy} icon={<LogIn className="h-4 w-4" />} className="w-full">
              Sign in
            </Button>
          </form>
        </Card>
        <p className="mt-4 text-center text-xs text-muted">Platform admin accounts are created on the server with php artisan platform:admin.</p>
      </div>
    </div>
  );
}
