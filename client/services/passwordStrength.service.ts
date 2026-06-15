export type PasswordStrengthLabel =
  | "Weak"
  | "Medium"
  | "Strong"
  | "Very Strong";

export interface PasswordStrength {
  score: number;
  label: PasswordStrengthLabel;
}

export function getPasswordStrength(password: string): PasswordStrength {
  let score = 0;

  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) {
    return { score, label: "Weak" };
  }

  if (score <= 3) {
    return { score, label: "Medium" };
  }

  if (score === 4) {
    return { score, label: "Strong" };
  }

  return { score, label: "Very Strong" };
}
