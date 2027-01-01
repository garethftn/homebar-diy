export function parseProbeConfig(url: unknown, key: unknown) {
  if (
    typeof url !== "string" ||
    !/^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url) ||
    typeof key !== "string" ||
    !/^sb_publishable_[A-Za-z0-9_-]{20,}$/.test(key)
  ) {
    throw new Error("Missing or invalid hosted test configuration");
  }
  return { url: url.replace(/\/$/, ""), key };
}
