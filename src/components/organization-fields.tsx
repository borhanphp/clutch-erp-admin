"use client";

import type { ApiError } from "@/lib/api";
import { CURRENCIES, timezones } from "@/lib/format";
import type { OrganizationProfile } from "@/lib/types";
import { Field, Input, Select } from "./ui";

export type ProfileForm = { [K in keyof OrganizationProfile]: string };

export function emptyProfile(): ProfileForm {
  return {
    name: "",
    legal_name: "",
    email: "",
    phone: "",
    website: "",
    address: "",
    currency: "BDT",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
  };
}

export function profileFrom(organization: OrganizationProfile): ProfileForm {
  return {
    name: organization.name,
    legal_name: organization.legal_name ?? "",
    email: organization.email ?? "",
    phone: organization.phone ?? "",
    website: organization.website ?? "",
    address: organization.address ?? "",
    currency: organization.currency,
    timezone: organization.timezone,
  };
}

/** The organization's own details, shared by registration and editing. */
export function OrganizationFields({ value, onChange, error }: { value: ProfileForm; onChange: (next: ProfileForm) => void; error: ApiError | null }) {
  const set = (key: keyof ProfileForm) => (event: { target: { value: string } }) => onChange({ ...value, [key]: event.target.value });
  const err = (field: string) => error?.field(field);

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Field label="Organization name" required error={err("name")}>
        {(id) => <Input id={id} value={value.name} onChange={set("name")} invalid={!!err("name")} required />}
      </Field>
      <Field label="Legal name" error={err("legal_name")}>
        {(id) => <Input id={id} value={value.legal_name} onChange={set("legal_name")} />}
      </Field>
      <Field label="Email" error={err("email")}>
        {(id) => <Input id={id} type="email" value={value.email} onChange={set("email")} invalid={!!err("email")} />}
      </Field>
      <Field label="Phone" error={err("phone")}>
        {(id) => <Input id={id} value={value.phone} onChange={set("phone")} />}
      </Field>
      <Field label="Website" error={err("website")}>
        {(id) => <Input id={id} value={value.website} onChange={set("website")} placeholder="https://" />}
      </Field>
      <Field label="Address" error={err("address")}>
        {(id) => <Input id={id} value={value.address} onChange={set("address")} />}
      </Field>
      <Field label="Currency" required error={err("currency")} hint="Default for its companies.">
        {(id) => (
          <Select id={id} value={value.currency} onChange={set("currency")}>
            {[...new Set([value.currency, ...CURRENCIES])].map((currency) => (
              <option key={currency}>{currency}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Timezone" required error={err("timezone")}>
        {(id) => (
          <Select id={id} value={value.timezone} onChange={set("timezone")} invalid={!!err("timezone")}>
            {[...new Set([value.timezone, ...timezones()])].map((zone) => (
              <option key={zone}>{zone}</option>
            ))}
          </Select>
        )}
      </Field>
    </div>
  );
}
