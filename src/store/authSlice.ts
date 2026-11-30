import type { Business, LanguageCode, User } from '@/src/types';

export type PendingOnboardingDraft = {
  name: string;
  category: string;
  location: string;
  phone?: string;
  currency: string;
  language: LanguageCode;
  whatsappAccessEnabled: boolean;
};

/** Auth / session fields kept on useAppStore (same persist key). */
export type AuthSliceState = {
  hydrated: boolean;
  isAuthenticated: boolean;
  hasOnboarded: boolean;
  demoMode: boolean;
  tourStep: number | null;
  user: User | null;
  business: Business | null;
  language: LanguageCode;
  pendingOnboardingDraft: PendingOnboardingDraft | null;
};

export const authInitialState: AuthSliceState = {
  hydrated: false,
  isAuthenticated: false,
  hasOnboarded: false,
  demoMode: false,
  tourStep: null,
  user: null,
  business: null,
  language: 'en',
  pendingOnboardingDraft: null,
};

export function authPartialize(state: AuthSliceState) {
  return {
    isAuthenticated: state.isAuthenticated,
    hasOnboarded: state.hasOnboarded,
    user: state.user,
    business: state.business,
    language: state.language,
  };
}
