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
    perks: ["Every pro component", "Every new one we add", "No renewals"],
  },
];

// pro stays hidden everywhere until both checkout links are set
export const PRO_ENABLED = process.env.PRO_ENABLED === "true";

// a hidden page still sends its title and description, so those are withheld too
export const proMetadata = (metadata: Metadata): Metadata =>
  PRO_ENABLED ? metadata : {};

export const SIGNED_IN_STORAGE = "rareui-signed-in";

// runs before first paint so members never see the get pro button flash
export const MEMBER_SCRIPT = `try{if(localStorage.getItem("${SIGNED_IN_STORAGE}"))document.documentElement.dataset.member=""}catch{}`;

export const PRO_REGISTRY = "@rareui-pro";

export const PRO_LICENSE = [
  "One license covers one person.",
  "Use pro components in any number of your own personal, commercial and client projects.",
  "Don't resell, share or republish the source code or your license key.",
  "Don't put them in a template, UI kit or component library.",
];

// this repo and its browser code are public, so previews are videos and pro source never goes here
const PRO_ITEMS: (Pick<
  ComponentItem,
  "name" | "category" | "description" | "interaction" | "props"
> & { registry: string })[] =
  process.env.PRO_ENABLED !== "true"
    ? []
    : [
        {
          name: "Folder",
          registry: "folder",
          category: "display",
          description: "A soft folder with a few cards peeking out of the top.",
          interaction:
            "Hover the folder and the flap folds forward while the cards fan out. It tilts toward your pointer and presses in when clicked. On touch screens, tap to open and tap again to close.",
          props: [
            {
              name: "color",
              type: "string",
              default: '"#8C9BFF"',
              control: "swatch",
              options: ["#8C9BFF", "#F2F2F4", "#FFD25E", "#F5A3C7", "#7FD1AE"],
              optionColors: {
                "#8C9BFF": "#8C9BFF",
                "#F2F2F4": "#F2F2F4",
                "#FFD25E": "#FFD25E",
                "#F5A3C7": "#F5A3C7",
                "#7FD1AE": "#7FD1AE",
              },
              description:
                "The color of the folder. The back panel is drawn a shade darker.",
            },
            {
              name: "items",
              type: "ReactNode[]",
              description:
                "What goes inside each card. Every item gets a white squircle frame. Three or four look best.",
            },
            {
              name: "label",
              type: "string",
              description: "The name shown under the folder.",
            },
            {
              name: "caption",
              type: "string",
              description: "A second line under the label.",
            },
            {
              name: "count",
              type: "number",
              description:
                "Shows a number in a pill on the front of the folder.",
            },
            {
              name: "countLabel",
              type: "string",
              description:
                "A word after the number that says what it counts, like fonts.",
            },
            {
              name: "open",
              type: "boolean",
              description:
                "Holds the folder open or closed. Leave it unset to open on hover.",
            },
            {
              name: "children",
              type: "ReactNode",
              description: "Content drawn on the front flap.",
            },
          ],
        },
        {
          name: "Attachment Tray",
          registry: "attachment-tray",
          category: "ai",
          description:
            "A prompt box that takes files, with thumbnails and upload progress.",
          interaction:
            "Drop files on the box, paste them, or click the paperclip. Images sharpen into focus as they upload. Remove one and the rest slide over. A failed upload can be retried.",
        },
        {
          name: "Notification Menu",
          registry: "notification-menu",
          category: "feedback",
          description:
            "A bell with an unread count that opens a list of notifications.",
          interaction:
            "The bell swings when a new notification arrives. Click it and the list grows out of it. Mark one or all as read and the count rolls down. Press Escape to close.",
        },
        {
          name: "Image Generation",
          registry: "image-generation",
          category: "ai",
          description:
            "A placeholder for an AI image that turns the prompt into the picture.",
          interaction:
            "Each word of the prompt breaks into fine dust while the image generates. When it is ready, the dust flies into place and the picture sharpens in.",
        },
        {
          name: "Tile Reveal",
          registry: "tile-reveal",
          category: "ai",
          description:
            "An AI image placeholder made of tiles that flip over to show the picture.",
          interaction:
            "A soft shimmer runs across the tiles while the image generates. When it is ready, they flip over in a diagonal wave.",
        },
        {
          name: "Halftone Reveal",
          registry: "halftone-reveal",
          category: "ai",
          description:
            "An AI image placeholder that prints the picture as halftone dots.",
          interaction:
            "Small dots ripple out from the center while the image generates. When it is ready, they swell into a halftone print, then the photo shows through.",
        },
        {
          name: "LED Wall",
          registry: "led-wall",
          category: "ai",
          description:
            "An AI image placeholder drawn as a wall of tiny lights.",
          interaction:
            "A soft ring sweeps across the dark lights while the image generates. When it is ready, they switch on from the center, then the photo takes over.",
        },
        {
          name: "Sliding Puzzle",
          registry: "sliding-puzzle",
          category: "ai",
          description:
            "An AI image placeholder that solves itself like a sliding puzzle.",
          interaction:
            "Plain tiles keep sliding into the empty slot while the image generates. When it is ready, each tile slides home and the missing corner fills in last.",
        },
      ];

export const proComponents: ComponentItem[] = PRO_ITEMS.map((item) => ({
  ...item,
  href: `/components/pro/${item.registry}`,
  preview: `/componentdemos/pro-${item.registry}.mp4`,
  dependencies: [{ name: "motion" }],
  pro: true,
}));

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

const SOURCE_ERRORS: Record<number, string> = {
  401: "We couldn't find your plan. If you just paid, open your account once, then come back.",
  403: "Your plan is no longer active. Check your billing or get a new plan.",
};

export type ProSourceResult =
  | { code: string }
  | { error: string; rejected: boolean };

export async function fetchProSource(name: string): Promise<ProSourceResult> {
  try {
    const res = await fetch(`${PRO_API}/r/${encodeURIComponent(name)}.json`, {
      credentials: "include",
    });
    if (res.status === 429) {
      const body: { message?: string } = await res.json();
      return {
        error: body.message ?? "Too many tries. Wait a minute and try again.",
        rejected: false,
      };
    }
    if (!res.ok) {
      return {
        error:
          SOURCE_ERRORS[res.status] ?? "Couldn't load the code. Try again.",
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
