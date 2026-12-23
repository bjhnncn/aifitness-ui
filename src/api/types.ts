export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  phone: string;
  password: string;
}

export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
}

export interface ContactRequest {
  email: string;
  message: string;
}

export type DietPlanCode = 'beginner-diet' | 'intermediate-diet' | 'professional-diet';

export type PlanTier = 'DIAMOND' | 'GOLD' | 'SILVER';

export interface DietPlan {
  planCode?: string;
  title: string;
  meals: string[];
}

export interface VideoFrame {
  jpegBase64: string;
}

export interface Exercise {
  id: string;
  name: string;
  gifUrl?: string | null;
  gifDataUrl?: string | null;
  bodyPart?: string | null;
}
