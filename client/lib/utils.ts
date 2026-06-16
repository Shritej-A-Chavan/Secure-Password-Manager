import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

const UPPERCASE = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWERCASE = "abcdefghijklmnopqrstuvwxyz";
const NUMBERS = "0123456789";
const SYMBOLS = "!@#$%^&*()_+-=[]{}|;:,.<>?";

export type PasswordStrengthLabel =
  | "Weak"
  | "Medium"
  | "Strong"
  | "Very Strong";

export interface PasswordStrength {
  score: number;
  label: PasswordStrengthLabel;
}

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getPasswordRules(password: string) {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
}

export function generatePassword(length: number) {
  const sets = [UPPERCASE, LOWERCASE, NUMBERS, SYMBOLS];

  const result: string[] = [];

  // Ensure at least one character from each set
  result.push(UPPERCASE[Math.floor(Math.random() * UPPERCASE.length)]);
  result.push(LOWERCASE[Math.floor(Math.random() * LOWERCASE.length)]);
  result.push(NUMBERS[Math.floor(Math.random() * NUMBERS.length)]);
  result.push(SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)]);

  const allChars = sets.join("");

  while (result.length < length) {
    result.push(allChars[Math.floor(Math.random() * allChars.length)]);
  }

  // Fisher–Yates shuffle
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result.join("");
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
