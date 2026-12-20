"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Building2, Check, Save, Store, Users } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { date, dateTime } from "@/lib/format";
import type { OrganizationDetail } from "@/lib/types";
import { useApi } from "@/lib/use-api";
import { OrganizationMark } from "@/components/organization-mark";
import { OrganizationFields, profileFrom, type ProfileForm } from "@/components/organization-fields";
import { Avatar, Button, Card, CardHeader, ErrorBanner, PageHeader, Spinner } from "@/components/ui";

export default function OrganizationPage() {
  const { id } = useParams<{ id: string }>();
  const { data, error, reload } = useApi<OrganizationDetail>(`organizations/${id}`);

  const back = (
    <Link href="/organizations" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
      <ArrowLeft className="h-4 w-4" /> Organizations
    </Link>
  );

  if (!data) {
    return (
      <div>
        {back}
        {error ? (
          <ErrorBanner message={error.status === 404 ? "This organization does not exist." : error.message} />
        ) : (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        )}
      </div>
    );
  }

  const stats = [
    { label: "Companies", value: data.companies_count, icon: Building2 },
    { label: "Branches", value: data.branches_count, icon: Store },
    { label: "Users", value: data.users_count, icon: Users },
  ];

  return (
    <div>
      <PageHeader
        back={back}
        title={
          <span className="flex items-center gap-3">
            <OrganizationMark organization={data} large />
            <span className="min-w-0">
              <span className="block truncate">{data.name}</span>
              <span className="block text-sm font-normal text-muted">Registered {date(data.created_at)}</span>
            </span>
          </span>
        }
      />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <ProfileCard key={data.id} organization={data} onSaved={reload} />

          <Card>
            <CardHeader title="Companies" description="Added and managed by the organization's admins in the dashboard." />
            <ul className="divide-y divide-line">
              {data.companies.map((company) => (
                <li key={company.id} className="flex items-center gap-3 px-5 py-3">
                  {company.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={company.logo_url} alt="" className="h-8 w-8 shrink-0 rounded-md border border-line bg-white object-contain" />
                  ) : (
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white" style={{ background: company.color }}>
                      {company.code.slice(0, 2)}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{company.name}</span>
                    <span className="block text-xs text-muted">
                      {company.branches_count} branch{company.branches_count === 1 ? "" : "es"} · added {date(company.created_at)}
                    </span>
                  </span>
                  <span className="rounded-md bg-surface-3 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-ink-2">{company.code}</span>
                  {!company.is_active && <span className="text-xs font-medium text-muted">Inactive</span>}
                </li>
              ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl bg-sidebar p-6 text-white shadow-card">
            <p className="text-[11px] font-bold tracking-[0.12em] text-sidebar-accent uppercase">At a glance</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {stats.map(({ label, value, icon: Icon }) => (
                <div key={label} className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                  <Icon className="h-4 w-4 text-sidebar-accent" />
                  <p className="tabular mt-2 text-xl font-bold">{value}</p>
                  <p className="text-[11px] text-stone-400">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <Card>
            <CardHeader title="Super admins" description="People with full control of this organization." />
            <ul className="divide-y divide-line">
              {data.admins.map((admin) => (
                <li key={admin.id} className="flex items-center gap-3 px-5 py-3">
                  <Avatar name={admin.name} src={admin.avatar_url} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {admin.name}
                      {!admin.is_active && <span className="ml-1.5 text-xs font-normal text-muted">(inactive)</span>}
                    </span>
                    <span className="block truncate text-xs text-muted">{admin.email}</span>
                    <span className="block text-xs text-muted">Last sign-in: {dateTime(admin.last_login_at)}</span>
                  </span>
                </li>
              ))}
              {data.admins.length === 0 && <li className="px-5 py-4 text-sm text-muted">No super admin.</li>}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}

function ProfileCard({ organization, onSaved }: { organization: OrganizationDetail; onSaved: () => void }) {
  const [form, setForm] = useState<ProfileForm>(() => profileFrom(organization));
  const [error, setError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      await api(`organizations/${organization.id}`, { method: "PUT", body: form });
      setSaved(true);
      onSaved();
    } catch (failure) {
      setError(failure instanceof ApiError ? failure : new ApiError("Saving failed.", 0));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <Card>
        <CardHeader title="Organization details" description="The organization's own admins can also edit these in the dashboard." />
        <div className="space-y-4 p-5">
          {error && Object.keys(error.errors).length === 0 && <ErrorBanner message={error.message} />}
          <OrganizationFields
            value={form}
            onChange={(next) => {
              setForm(next);
              setSaved(false);
            }}
            error={error}
          />
        </div>
        <div className="flex items-center justify-end gap-3 border-t border-line bg-surface-2 px-5 py-3.5">
          {saved && (
            <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
              <Check className="h-4 w-4" /> Saved
            </span>
          )}
          <Button type="submit" loading={busy} icon={<Save className="h-4 w-4" />}>
            Save changes
          </Button>
        </div>
      </Card>
    </form>
  );
}
