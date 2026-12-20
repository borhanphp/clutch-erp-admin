import type { Organization } from "@/lib/types";

/** The organization's logo, or its initials when it has none. */
export function OrganizationMark({ organization, large }: { organization: Pick<Organization, "name" | "logo_url">; large?: boolean }) {
  const size = large ? "h-14 w-14 rounded-xl text-lg" : "h-9 w-9 rounded-lg text-xs";
  if (organization.logo_url) {
    return (
      <span className={`flex shrink-0 items-center justify-center overflow-hidden border border-line bg-white ${size}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={organization.logo_url} alt="" className="h-full w-full object-contain" />
      </span>
    );
  }
  return (
    <span className={`flex shrink-0 items-center justify-center bg-brand/10 font-bold text-brand ${size}`}>
      {organization.name
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word[0]?.toUpperCase())
        .join("")}
    </span>
  );
}
