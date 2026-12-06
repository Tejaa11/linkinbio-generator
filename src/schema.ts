export const THEMES = ["minimal", "midnight", "sunset", "forest"] as const;
export type ThemeName = (typeof THEMES)[number];

export interface BioLink {
  label: string;
  url: string;
  badge?: string;
}

export interface BioConfig {
  name: string;
  bio: string;
  avatar?: string;
  theme: ThemeName;
  links: BioLink[];
  socials: { label: string; url: string }[];
  footer: string;
}

export function assertSafeUrl(raw: string, fieldName: string): string {
  const trimmed = raw.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error(`Invalid URL for ${fieldName}: '${raw}'`);
  }
  if (!["http:", "https:", "mailto:"].includes(parsed.protocol)) {
    throw new Error(`Unsafe URL scheme '${parsed.protocol}' in ${fieldName}. Allowed: http, https, mailto.`);
  }
  return trimmed;
}

export function validateConfig(raw: unknown, themeOverride?: string): BioConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Config must be an object.");
  }
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === "string" ? obj.name.trim() : "";
  if (!name) {
    throw new Error("Config field 'name' is required and must be non-empty.");
  }

  const themeCandidate = (themeOverride || (typeof obj.theme === "string" ? obj.theme : "minimal")).trim();
  if (!THEMES.includes(themeCandidate as ThemeName)) {
    throw new Error(`Unknown theme '${themeCandidate}'. Available: ${THEMES.join(", ")}.`);
  }

  const avatar =
    typeof obj.avatar === "string" && obj.avatar.trim()
      ? assertSafeUrl(obj.avatar, "avatar")
      : undefined;

  if (!Array.isArray(obj.links)) {
    throw new Error("Config field 'links' must be an array.");
  }
  const links: BioLink[] = obj.links.map((item, idx) => {
    if (!item || typeof item !== "object") throw new Error(`links[${idx}] must be an object.`);
    const rec = item as Record<string, unknown>;
    const label = typeof rec.label === "string" ? rec.label.trim() : "";
    const url = typeof rec.url === "string" ? rec.url.trim() : "";
    if (!label || !url) throw new Error(`links[${idx}] requires both 'label' and 'url'.`);
    return {
      label,
      url: assertSafeUrl(url, `links[${idx}].url`),
      badge: typeof rec.badge === "string" && rec.badge.trim() ? rec.badge.trim() : undefined,
    };
  });

  const socialsRaw = Array.isArray(obj.socials) ? obj.socials : [];
  const socials = socialsRaw.map((item, idx) => {
    const rec = item as Record<string, unknown>;
    const label = typeof rec?.label === "string" ? rec.label.trim() : "";
    const url = typeof rec?.url === "string" ? rec.url.trim() : "";
    if (!label || !url) throw new Error(`socials[${idx}] requires both 'label' and 'url'.`);
    return { label, url: assertSafeUrl(url, `socials[${idx}].url`) };
  });

  return {
    name,
    bio: typeof obj.bio === "string" ? obj.bio.trim() : "",
    avatar,
    theme: themeCandidate as ThemeName,
    links,
    socials,
    footer: typeof obj.footer === "string" ? obj.footer.trim() : "",
  };
}
