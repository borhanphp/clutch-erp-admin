"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, ChevronLeft, ChevronRight, Plus, Search } from "lucide-react";
import { date } from "@/lib/format";
import type { Organization, Paginated } from "@/lib/types";
import { useApi, useDebounced } from "@/lib/use-api";
import { OrganizationMark } from "@/components/organization-mark";
import { Button, buttonClass, Card, ErrorBanner, Input, PageHeader, Spinner } from "@/components/ui";

export default function OrganizationsPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const term = useDebounced(search.trim());
  const { data, error, loading } = useApi<Paginated<Organization>>("organizations", { search: term, page });

  return (
    <div>
      <PageHeader
        title="Organizations"
        description="Every business using Clutch Inventory. Each one only ever sees its own data."
        actions={
          <Link href="/organizations/new" className={buttonClass()}>
            <Plus className="h-4 w-4" /> Register organization
          </Link>
        }
      />

      <Card>
        <div className="flex items-center gap-3 border-b border-line p-4">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              type="search"
              placeholder="Search by name or email"
              aria-label="Search organizations"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="pl-9"
            />
          </div>
          {loading && <Spinner className="h-4 w-4" />}
        </div>

        {error && (
          <div className="p-4">
            <ErrorBanner message={error.message} />
          </div>
        )}

        {data && data.data.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-line bg-surface text-brand shadow-card">
              <Building2 className="h-6 w-6" />
            </span>
            <p className="mt-4 font-semibold">{term ? "No organizations match your search" : "No organizations yet"}</p>
            <p className="mt-1 text-sm text-muted">{term ? "Try another name or email." : "Register the first one to get started."}</p>
          </div>
        ) : (
          data && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line text-left text-xs font-semibold tracking-wide text-muted uppercase">
                    <th className="px-5 py-3">Organization</th>
                    <th className="px-5 py-3 text-right">Companies</th>
                    <th className="px-5 py-3 text-right">Branches</th>
                    <th className="px-5 py-3 text-right">Users</th>
                    <th className="px-5 py-3">Currency</th>
                    <th className="px-5 py-3">Registered</th>
                  </tr>
                </thead>
                <tbody>
                  {data.data.map((organization) => (
                    <tr key={organization.id} className="border-b border-line last:border-0 hover:bg-surface-2">
                      <td className="px-5 py-3">
                        <Link href={`/organizations/${organization.id}`} className="flex items-center gap-3">
                          <OrganizationMark organization={organization} />
                          <span className="min-w-0">
                            <span className="block truncate font-semibold text-ink hover:text-brand">{organization.name}</span>
                            <span className="block truncate text-xs text-muted">{organization.email ?? organization.legal_name ?? "—"}</span>
                          </span>
                        </Link>
                      </td>
                      <td className="tabular px-5 py-3 text-right">{organization.companies_count}</td>
                      <td className="tabular px-5 py-3 text-right">{organization.branches_count}</td>
                      <td className="tabular px-5 py-3 text-right">{organization.users_count}</td>
                      <td className="px-5 py-3 font-mono text-xs">{organization.currency}</td>
                      <td className="px-5 py-3 whitespace-nowrap text-muted">{date(organization.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}

        {!data && !error && (
          <div className="flex justify-center py-16">
            <Spinner />
          </div>
        )}

        {data && data.last_page > 1 && (
          <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-sm text-muted">
            <span>
              {data.from}–{data.to} of {data.total}
            </span>
            <div className="flex gap-2">
              <Button variant="secondary" icon={<ChevronLeft className="h-4 w-4" />} disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Previous
              </Button>
              <Button variant="secondary" disabled={page >= data.last_page} onClick={() => setPage((p) => p + 1)}>
                Next <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
