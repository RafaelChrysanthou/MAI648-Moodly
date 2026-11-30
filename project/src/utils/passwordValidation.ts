const SPECIAL_CHARACTER_PATTERN = /[\p{P}\p{S}]/u;

export function getPasswordValidationError(password: string): string | undefined {
  if (!password) {
    return 'Password is required.';
  }
  if (Array.from(password).length < 8) {
    return 'Password must be at least 8 characters.';
  }
  if (!/\p{Lu}/u.test(password)) {
    return 'Password must include at least one uppercase letter.';
  }
  if (!/\p{Ll}/u.test(password)) {
    return 'Password must include at least one lowercase letter.';
  }
  if (!/\p{N}/u.test(password)) {
    return 'Password must include at least one number.';
  }
  if (!SPECIAL_CHARACTER_PATTERN.test(password)) {
    return 'Password must include at least one special character, such as ! @ # $ % & * ?.';
  }
}

export function getConfirmPasswordError(
  password: string,
  confirmation: string
): string | undefined {
  if (!confirmation) {
    return 'Please confirm your password.';
  }
  if (password !== confirmation) {
    return 'Passwords do not match.';
  }
}
