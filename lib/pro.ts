import type { Metadata } from "next";
import type { ComponentItem } from "@/lib/components";

export type ProPlan = {
  id: "monthly" | "lifetime";
  name: string;
  price: number;
  period: string;
  perks: string[];
  checkoutUrl?: string;
};

export const PRO_PLANS: ProPlan[] = [
  {
    id: "monthly",
    name: "Monthly",
    price: 29,
    period: "/month",
    checkoutUrl: process.env.NEXT_PUBLIC_PRO_MONTHLY_CHECKOUT,
    perks: [
      "Every pro component",
      "New ones while subscribed",
      "Cancel anytime",
    ],
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: 249,
    period: "once",
    checkoutUrl: process.env.NEXT_PUBLIC_PRO_LIFETIME_CHECKOUT,
    perks: [
      "Every pro component",
      "Every new one we add",
      "No renewals",
    ],
  },
];

// pro stays hidden everywhere until both checkout links are set
export const PRO_ENABLED = PRO_PLANS.every((plan) => plan.checkoutUrl);

// a hidden page still sends its title and description, so those are withheld too
export const proMetadata = (metadata: Metadata): Metadata =>
  PRO_ENABLED ? metadata : {};

export const PRO_KEY_STORAGE = "rareui-pro-key";
export const SIGNED_IN_STORAGE = "rareui-signed-in";

// runs before first paint so members never see the get pro button flash
export const MEMBER_SCRIPT = `try{if(localStorage.getItem("${SIGNED_IN_STORAGE}")||localStorage.getItem("${PRO_KEY_STORAGE}"))document.documentElement.dataset.member=""}catch{}`;

export const PRO_REGISTRY = "@rareui-pro";

export const PRO_LICENSE = [
  "One license covers one person.",
  "Use pro components in any number of your own personal, commercial and client projects.",
  "Don't resell, share or republish the source code or your license key.",
  "Don't put them in a template, UI kit or component library.",
];

const allProComponents: ComponentItem[] = [
  {
    name: "Pro Placeholder",
    href: "/components/pro/pro-placeholder",
    category: "display",
    pro: true,
    registry: "pro-placeholder",
    description: "A stand-in used to test pro installs.",
  },
];

export const proComponents = PRO_ENABLED ? allProComponents : [];

export const PRO_REGISTRY_CONFIG = `{
  "registries": {
    "${PRO_REGISTRY}": {
      "url": "https://api.rareui.com/r/{name}.json",
      "headers": {
        "Authorization": "Bearer \${RAREUI_PRO_KEY}"
      }
    }
  }
}`;

// local dev goes through a rewrite in next.config.ts so login cookies stay on one origin
export const PRO_API =
  process.env.NODE_ENV === "development"
    ? "/pro-api"
    : "https://api.rareui.com";

const KEY_ERRORS: Record<number, string> = {
  401: "That key didn't work. Check it and try again.",
  403: "This key is no longer active. Check your billing or get a new key.",
  429: "Too many tries. Wait a minute and try again.",
};

const SESSION_ERRORS: Record<number, string> = {
  ...KEY_ERRORS,
  401: "We couldn't find your plan. If you just paid, open your account once, then come back.",
  403: "Your plan is no longer active. Check your billing or get a new plan.",
};

export type ProSourceResult =
  | { code: string }
  | { error: string; rejected: boolean };

export async function fetchProSource(
  name: string,
  key: string | null,
): Promise<ProSourceResult> {
  try {
    const res = await fetch(`${PRO_API}/r/${encodeURIComponent(name)}.json`, {
      credentials: "include",
      headers: key ? { Authorization: `Bearer ${key}` } : undefined,
    });
    if (!res.ok) {
      return {
        error:
          (key ? KEY_ERRORS : SESSION_ERRORS)[res.status] ??
          "Couldn't load the code. Try again.",
        rejected: res.status === 401 || res.status === 403,
      };
    }
    const item: { files: { path: string; content: string }[] } =
      await res.json();
    const code =
      item.files.length === 1
        ? item.files[0].content
        : item.files.map((f) => `// ${f.path}\n\n${f.content}`).join("\n\n");
    return { code };
  } catch {
    return { error: "Couldn't load the code. Try again.", rejected: false };
  }
}
