import { beforeEach, describe, expect, it, vi } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { createOAuthClient } from "./oauth-flow";

vi.mock("@supabase/supabase-js", () => ({ createClient: vi.fn() }));
const url = "https://" + "b".repeat(20) + ".supabase.co";
const key = "sb_publishable_" + "b".repeat(25);
const redirect = new URL("https://example.invalid/homebar/auth-test.html");
const storage = {} as Storage;
const validUser = {
  is_anonymous: false,
  app_metadata: { provider: "github" },
  identities: [{ provider: "github" }],
};
const fake = {
  getUser: vi.fn(),
  signInWithOAuth: vi.fn(),
  exchangeCodeForSession: vi.fn(),
  signOut: vi.fn(),
};
beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(createClient).mockReturnValue({
    auth: fake,
  } as unknown as ReturnType<typeof createClient>);
  fake.getUser.mockResolvedValue({ data: { user: validUser }, error: null });
  fake.signInWithOAuth.mockResolvedValue({ error: null });
  fake.exchangeCodeForSession.mockResolvedValue({ error: null });
  fake.signOut.mockResolvedValue({ error: null });
});
describe("actual SDK adapter contract (no network)", () => {
  it("sets only PKCE, same-tab storage, exact callback, and local-scope logout", async () => {
    const auth = createOAuthClient(url, key, redirect, storage);
    expect(createClient).toHaveBeenCalledWith(url, key, {
      auth: {
        flowType: "pkce",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: expect.stringContaining(
          encodeURIComponent(redirect.pathname),
        ),
        storage,
      },
    });
    expect(fake.signInWithOAuth).not.toHaveBeenCalled();
    await auth.login();
    expect(fake.signInWithOAuth).toHaveBeenCalledWith({
      provider: "github",
      options: { redirectTo: redirect.href },
    });
    expect(await auth.exchange({ kind: "code", code: "synthetic" })).toBe(true);
    expect(fake.getUser).toHaveBeenCalledOnce();
    await auth.logout();
    expect(fake.signOut).toHaveBeenCalledWith({ scope: "local" });
  });
  it.each([
    { ...validUser, is_anonymous: true },
    { ...validUser, app_metadata: { provider: "email" } },
    { ...validUser, identities: [] },
    {
      ...validUser,
      identities: [{ provider: "github" }, { provider: "email" }],
    },
    {
      ...validUser,
      identities: [{ provider: "github" }, { provider: "github" }],
    },
    null,
  ])(
    "refuses an unverified, anonymous, or mixed-provider identity",
    async (user) => {
      fake.getUser.mockResolvedValueOnce({ data: { user }, error: null });
      expect(
        await createOAuthClient(
          url,
          key,
          redirect,
          storage,
        ).verifiedGithubSignIn(),
      ).toBe(false);
    },
  );
  it("fails closed if the auth server reports an error", async () => {
    fake.getUser.mockResolvedValueOnce({
      data: { user: validUser },
      error: { message: "test" },
    });
    expect(
      await createOAuthClient(
        url,
        key,
        redirect,
        storage,
      ).verifiedGithubSignIn(),
    ).toBe(false);
  });
});
