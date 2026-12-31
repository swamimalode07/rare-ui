import { PRO_API } from "@/lib/pro";

export type ProAccount = {
  email: string;
  plan: "monthly" | "lifetime" | null;
  active: boolean;
  key: string | null;
  billing: boolean;
  canRotate?: boolean;
};

export type Profile = {
  name: string;
  email: string;
  image?: string | null;
};

export class AccountError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  body?: unknown,
  extraHeaders?: Record<string, string>,
): Promise<T> {
  const res = await fetch(`${PRO_API}${path}`, {
    method: body === undefined ? "GET" : "POST",
    credentials: "include",
    headers:
      body === undefined
        ? undefined
        : { "Content-Type": "application/json", ...extraHeaders },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new AccountError(data?.message ?? "Something went wrong.", res.status);
  }
  return data;
}

const returnUrls = () => ({
  callbackURL: `${window.location.origin}/account`,
  errorCallbackURL: `${window.location.origin}/sign-in`,
});

export const sendSignInLink = (email: string, captcha?: string | null) =>
  request(
    "/auth/sign-in/magic-link",
    { email },
    captcha ? { "X-Captcha-Response": captcha } : undefined,
  );

export const magicLinkUrl = (token: string) =>
  `${PRO_API}/auth/magic-link/verify?${new URLSearchParams({ token, ...returnUrls() })}`;

export const startGoogleSignIn = () =>
  request<{ url: string }>("/auth/sign-in/social", {
    provider: "google",
    ...returnUrls(),
  });

export const signOut = () => request("/auth/sign-out", {});

export const fetchProfile = async () =>
  (await request<{ user: Profile } | null>("/auth/get-session"))?.user ?? null;

export const fetchAccount = () => request<ProAccount>("/account");

export const claimKey = (key: string) =>
  request<ProAccount>("/account/claim", { key });

export const rotateKey = () => request<ProAccount>("/account/rotate", {});

export const openBilling = () =>
  request<{ url: string }>("/account/billing", {});
