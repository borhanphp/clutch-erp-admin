export interface PlatformAdmin {
  id: number;
  name: string;
  email: string;
  last_login_at: string | null;
}

export interface OrganizationProfile {
  name: string;
  legal_name: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  address: string | null;
  currency: string;
  timezone: string;
}

export interface Organization extends OrganizationProfile {
  id: number;
  logo_url: string | null;
  created_at: string;
  companies_count: number;
  branches_count: number;
  users_count: number;
}

export interface OrganizationDetail extends Organization {
  companies: {
    id: number;
    name: string;
    code: string;
    color: string;
    logo_url: string | null;
    is_active: boolean;
    branches_count: number;
    created_at: string;
  }[];
  admins: {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    last_login_at: string | null;
    avatar_url: string | null;
  }[];
}

export interface Paginated<T> {
  data: T[];
  current_page: number;
  last_page: number;
  total: number;
  from: number | null;
  to: number | null;
}
