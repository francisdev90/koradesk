const superAdminEmails = new Set(["henryfrancis238@gmail.com"]);

export function isSuperAdminEmail(email: string | null | undefined) {
  return Boolean(email && superAdminEmails.has(email.trim().toLowerCase()));
}
