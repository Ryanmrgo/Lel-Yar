const SIGNUP_PHONE_KEY = 'lelya.signup.phone';
const AUTH_FLOW_KEY = 'lelya.auth.flow';

export function setPendingAuthFlow(flow: 'login' | 'signup', phone: string): void {
  sessionStorage.setItem(AUTH_FLOW_KEY, flow);
  sessionStorage.setItem(SIGNUP_PHONE_KEY, phone);
}

export function getPendingAuthFlow(): { flow: 'login' | 'signup'; phone: string } | null {
  const flow = sessionStorage.getItem(AUTH_FLOW_KEY);
  const phone = sessionStorage.getItem(SIGNUP_PHONE_KEY);

  if ((flow === 'login' || flow === 'signup') && phone) {
    return { flow, phone };
  }

  return null;
}

export function clearPendingAuthFlow(): void {
  sessionStorage.removeItem(AUTH_FLOW_KEY);
  sessionStorage.removeItem(SIGNUP_PHONE_KEY);
}

export function normalizeMyanmarPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  const withoutLeadingZero = digits.replace(/^0+/, '');

  if (withoutLeadingZero.startsWith('95')) {
    return `+${withoutLeadingZero}`;
  }

  return `+95${withoutLeadingZero}`;
}
