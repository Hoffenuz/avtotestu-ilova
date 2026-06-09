export interface Profile {
  id: string;
  username: string | null;
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
  tariff_days: number | null;
  tariff_end_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  plan_name: string;
  status: string;
  started_at: string;
  expires_at: string;
  ends_at: string;
  tariff_days: number;
  is_trial: boolean;
  assigned_by: string | null;
  note: string | null;
  amount: number | null;
  currency: string;
  created_at: string;
  updated_at: string;
}

export interface TestResult {
  id: string;
  user_id: string;
  variant: number;
  correct_answers: number;
  total_questions: number;
  time_taken_seconds: number | null;
  completed_at: string;
  created_at: string;
}
