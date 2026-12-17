export async function hashInvitationToken(token: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
  return Array.from(new Uint8Array(digest), (value) => value.toString(16).padStart(2, "0")).join("");
}

export async function getInvitationSignupDetails(db: D1Database, token: string) {
  if (!/^[a-f0-9]{64}$/i.test(token)) return null;
  const tokenHash = await hashInvitationToken(token);
  return db.prepare(
    `SELECT o.name, o.sector, i.email
     FROM organization_invitations i
     INNER JOIN organizations o ON o.id = i.organization_id
     WHERE i.token_hash = ? AND i.accepted_at IS NULL AND i.revoked_at IS NULL AND i.expires_at > ?
     LIMIT 1`,
  ).bind(tokenHash, Date.now()).first<{ name: string; sector: string; email: string }>();
}
