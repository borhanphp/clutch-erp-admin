"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Building2, Check, Copy, KeyRound, ShieldCheck, Sparkles, Store } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import type { OrganizationDetail } from "@/lib/types";
import { emptyProfile, OrganizationFields, type ProfileForm } from "@/components/organization-fields";
import { Button, buttonClass, Card, CardHeader, ErrorBanner, Field, Input, PageHeader } from "@/components/ui";

const DASHBOARD_URL = process.env.NEXT_PUBLIC_DASHBOARD_URL ?? "http://localhost:3000";

interface Setup {
  company_name: string;
  company_code: string;
  admin_name: string;
  admin_email: string;
  admin_password: string;
}

/** A readable password without look-alike characters, for handing to the new admin. */
function generatePassword(): string {
  const alphabet = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint32Array(14));
  return Array.from(bytes, (n) => alphabet[n % alphabet.length]).join("");
}

/** Suggest a short company code from a name: "Global System" → "GS". */
function codeFrom(name: string): string {
  const words = name.toUpperCase().replace(/[^A-Z0-9 ]/g, "").split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  return (words.length === 1 ? words[0].slice(0, 4) : words.map((w) => w[0]).join("")).slice(0, 12);
}

export default function RegisterOrganizationPage() {
  const [profile, setProfile] = useState<ProfileForm>(emptyProfile);
  const [setup, setSetup] = useState<Setup>({ company_name: "", company_code: "", admin_name: "", admin_email: "", admin_password: "" });
  // Company name and code follow the organization name until someone edits them.
  const [companyTouched, setCompanyTouched] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [created, setCreated] = useState<{ organization: OrganizationDetail; email: string; password: string } | null>(null);

  const company = companyTouched ? setup : { ...setup, company_name: profile.name, company_code: codeFrom(profile.name) };
  const err = (field: string) => error?.field(field);
  const setField = (key: keyof Setup) => (event: { target: { value: string } }) => {
    if (key === "company_name" || key === "company_code") {
      setSetup({ ...company, [key]: event.target.value });
      setCompanyTouched(true);
    } else {
      setSetup({ ...setup, [key]: event.target.value });
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const organization = await api<OrganizationDetail>("organizations", { body: { ...profile, ...company } });
      setCreated({ organization, email: company.admin_email.toLowerCase(), password: company.admin_password });
      window.scrollTo({ top: 0 });
    } catch (failure) {
      setError(failure instanceof ApiError ? failure : new ApiError("Registration failed.", 0));
    } finally {
      setBusy(false);
    }
  };

  if (created) {
    return (
      <Registered
        {...created}
        onAnother={() => {
          setCreated(null);
          setProfile(emptyProfile());
          setSetup({ company_name: "", company_code: "", admin_name: "", admin_email: "", admin_password: "" });
          setCompanyTouched(false);
        }}
      />
    );
  }

  return (
    <form onSubmit={submit}>
      <PageHeader
        back={
          <Link href="/organizations" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
            <ArrowLeft className="h-4 w-4" /> Organizations
          </Link>
        }
        title="Register organization"
        description="Creates a separate organization with its first company and the super admin who will run it."
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {error && Object.keys(error.errors).length === 0 && <ErrorBanner message={error.message} />}

          <Card>
            <CardHeader title="Organization" description="The business signing up. Its admin can change all of this later." />
            <div className="p-5">
              <OrganizationFields value={profile} onChange={setProfile} error={error} />
            </div>
          </Card>

          <Card>
            <CardHeader title="First company" description="Organizations hold one or more companies; this is the first. More can be added in the app." />
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <Field label="Company name" required error={err("company_name")}>
                {(id) => <Input id={id} value={company.company_name} onChange={setField("company_name")} invalid={!!err("company_name")} required />}
              </Field>
              <Field label="Code" required error={err("company_code")} hint="Short code shown on badges and documents, e.g. GS.">
                {(id) => (
                  <Input
                    id={id}
                    value={company.company_code}
                    maxLength={12}
                    onChange={(e) => setField("company_code")({ target: { value: e.target.value.toUpperCase() } })}
                    invalid={!!err("company_code")}
                    className="font-mono uppercase"
                    required
                  />
                )}
              </Field>
            </div>
          </Card>

          <Card>
            <CardHeader title="Super admin" description="Signs in to the dashboard and sets up branches, users and stock." />
            <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-2">
              <Field label="Full name" required error={err("admin_name")}>
                {(id) => <Input id={id} value={setup.admin_name} onChange={setField("admin_name")} invalid={!!err("admin_name")} required />}
              </Field>
              <Field label="Sign-in email" required error={err("admin_email")}>
                {(id) => <Input id={id} type="email" value={setup.admin_email} onChange={setField("admin_email")} invalid={!!err("admin_email")} required />}
              </Field>
              <Field label="Password" required error={err("admin_password")} hint="At least 8 characters. You will see it once more after registering." className="sm:col-span-2">
                {(id) => (
                  <div className="flex gap-2">
                    <Input
                      id={id}
                      value={setup.admin_password}
                      onChange={setField("admin_password")}
                      invalid={!!err("admin_password")}
                      minLength={8}
                      required
                      autoComplete="new-password"
                      className="font-mono"
                    />
                    <Button variant="secondary" icon={<Sparkles className="h-4 w-4" />} onClick={() => setSetup({ ...setup, admin_password: generatePassword() })}>
                      Generate
                    </Button>
                  </div>
                )}
              </Field>
            </div>
          </Card>

          <div className="flex justify-end gap-2">
            <Link href="/organizations" className={buttonClass("secondary")}>
              Cancel
            </Link>
            <Button type="submit" loading={busy} icon={<Check className="h-4 w-4" />}>
              Register organization
            </Button>
          </div>
        </div>

        <Card className="h-fit p-5">
          <p className="text-sm font-semibold">What gets created</p>
          <ul className="mt-4 space-y-4 text-sm text-ink-2">
            <Step icon={<Building2 className="h-4 w-4" />} title="A separate organization">
              Its own companies, users, stock and reports. It never sees other organizations, and they never see it.
            </Step>
            <Step icon={<Store className="h-4 w-4" />} title="Its first company">
              With no branches yet: the admin adds shops and warehouses after signing in.
            </Step>
            <Step icon={<ShieldCheck className="h-4 w-4" />} title="A super admin">
              Full control inside this organization only.
            </Step>
          </ul>
        </Card>
      </div>
    </form>
  );
}

function Step({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">{icon}</span>
      <span>
        <span className="block font-semibold text-ink">{title}</span>
        <span className="text-muted">{children}</span>
      </span>
    </li>
  );
}

function Registered({ organization, email, password, onAnother }: { organization: OrganizationDetail; email: string; password: string; onAnother: () => void }) {
  const [copied, setCopied] = useState(false);
  const handover = `Your Clutch Inventory account for ${organization.name} is ready.\nSign in at ${DASHBOARD_URL}\nEmail: ${email}\nPassword: ${password}\nPlease change the password after signing in.`;

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="p-6 sm:p-8">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <Check className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">{organization.name} is registered</h1>
        <p className="mt-1 text-sm text-muted">
          Send these sign-in details to the new super admin. The password is not shown again; they can change it from their profile.
        </p>

        <dl className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface-2 text-sm">
          <Row label="Dashboard">{DASHBOARD_URL}</Row>
          <Row label="Email">{email}</Row>
          <Row label="Password">
            <span className="inline-flex items-center gap-1.5 font-mono">
              <KeyRound className="h-3.5 w-3.5 text-muted" />
              {password}
            </span>
          </Row>
          <Row label="First company">
            {organization.companies[0]?.name} <span className="font-mono text-xs text-muted">({organization.companies[0]?.code})</span>
          </Row>
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            icon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            onClick={() => {
              void navigator.clipboard.writeText(handover).then(() => setCopied(true));
            }}
          >
            {copied ? "Copied" : "Copy sign-in details"}
          </Button>
          <Link href={`/organizations/${organization.id}`} className={buttonClass("primary")}>
            View organization
          </Link>
          <Button variant="ghost" onClick={onAnother}>
            Register another
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3">
      <dt className="text-muted">{label}</dt>
      <dd className="font-medium break-all text-ink">{children}</dd>
    </div>
  );
}
