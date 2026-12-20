const dateFormat = new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "short", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat(undefined, { day: "2-digit", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });

export function date(value: string | null | undefined): string {
  return value ? dateFormat.format(new Date(value)) : "—";
}

export function dateTime(value: string | null | undefined): string {
  return value ? dateTimeFormat.format(new Date(value)) : "Never";
}


export const CURRENCIES = ["BDT", "AUD", "USD", "EUR", "GBP", "NZD", "CAD", "SGD", "INR", "JPY", "AED", "ZAR"];

export function timezones(): string[] {
  try {
    return Intl.supportedValuesOf("timeZone");
  } catch {
    return ["UTC", "Asia/Dhaka", "Australia/Sydney", "Europe/London", "America/New_York"];
  }
}
