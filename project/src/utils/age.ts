export function getAge(dateOfBirth?: string): number | null {
  if (!dateOfBirth || !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) return null
  const [year, month, day] = dateOfBirth.split("-").map(Number)
  const date = new Date(year, month - 1, day)
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  )
    return null
  const today = new Date()
  let age = today.getFullYear() - year
  if (
    today.getMonth() + 1 < month ||
    (today.getMonth() + 1 === month && today.getDate() < day)
  )
    age--
  return age >= 0 && age <= 120 ? age : null
}
export function validateDateOfBirth(value: string): string | null {
  if (!value) return "Date of birth is required."
  return getAge(value) === null
    ? "Enter a valid date of birth (not in the future)."
    : null
}
