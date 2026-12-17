export function defaultOrganizationSubdomain(slug: string) {
  const suffix = slug.slice(-8).toLowerCase();
  const name = slug.replace(/-[a-f0-9]{8}$/i, "").slice(0, 31).replace(/-+$/g, "");
  return `${name || "org"}-${suffix}`;
}
