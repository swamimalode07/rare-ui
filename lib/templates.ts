import { PRO_ENABLED } from "@/lib/pro";

export type TemplateItem = {
  slug: string;
  name: string;
  description: string;
  registry: string;
  image: { light: string; dark: string };
  uses: { name: string; href: string }[];
  route: string;
  pro?: boolean;
};

const ITEMS: TemplateItem[] = [
  {
    slug: "ai-chat",
    name: "AI Chat",
    description:
      "A full chat page with history, streaming replies, attachments and voice.",
    registry: "ai-chat",
    image: {
      light: "/templates/ai-chat-light.webp",
      dark: "/templates/ai-chat-dark.webp",
    },
    uses: [
      { name: "Attachment Tray", href: "/components/pro/attachment-tray" },
      { name: "AI Status", href: "/components/aistatus" },
    ],
    route: "app/chat/page.tsx",
    pro: true,
  },
  {
    slug: "waitlist",
    name: "Waitlist",
    description:
      "A one page waitlist where the email field posts itself into an envelope.",
    registry: "waitlist",
    image: {
      light: "/templates/waitlist-light.webp",
      dark: "/templates/waitlist-dark.webp",
    },
    uses: [{ name: "Waitlist Envelope", href: "/components/waitlistenvelope" }],
    route: "app/waitlist/page.tsx",
    pro: true,
  },
  {
    slug: "image-studio",
    name: "Image Studio",
    description:
      "An image studio with a prompt box, five ways for a picture to appear, favorites and a full screen view.",
    registry: "image-studio",
    image: {
      light: "/templates/image-studio-light.webp",
      dark: "/templates/image-studio-dark.webp",
    },
    uses: [
      { name: "Image Generation", href: "/components/pro/image-generation" },
      { name: "Tile Reveal", href: "/components/pro/tile-reveal" },
      { name: "Halftone Reveal", href: "/components/pro/halftone-reveal" },
      { name: "LED Wall", href: "/components/pro/led-wall" },
      { name: "Sliding Puzzle", href: "/components/pro/sliding-puzzle" },
    ],
    route: "app/studio/page.tsx",
    pro: true,
  },
  {
    slug: "booking",
    name: "Booking",
    description:
      "A booking page where visitors pick a day and time, add their details and save the meeting to their calendar.",
    registry: "booking",
    image: {
      light: "/templates/booking-light.webp",
      dark: "/templates/booking-dark.webp",
    },
    uses: [],
    route: "app/book/page.tsx",
    pro: true,
  },
  {
    slug: "pricing",
    name: "Pricing",
    description:
      "A pricing page with plan cards, a monthly and yearly toggle, a plan comparison table and a FAQ.",
    registry: "pricing",
    image: {
      light: "/templates/pricing-light.webp",
      dark: "/templates/pricing-dark.webp",
    },
    uses: [],
    route: "app/pricing/page.tsx",
    pro: true,
  },
  {
    slug: "settings",
    name: "Settings",
    description:
      "A settings page with profile, billing, team members, API keys and a danger zone, with save states.",
    registry: "settings",
    image: {
      light: "/templates/settings-light.webp",
      dark: "/templates/settings-dark.webp",
    },
    uses: [],
    route: "app/settings/page.tsx",
    pro: true,
  },
  {
    slug: "dashboard",
    name: "Dashboard",
    description:
      "A business dashboard with grouped sidebar, range switch, revenue and traffic charts with a brush, orders, service checks and connect states.",
    registry: "dashboard",
    image: {
      light: "/templates/dashboard-light.webp",
      dark: "/templates/dashboard-dark.webp",
    },
    uses: [],
    route: "app/dashboard/page.tsx",
    pro: true,
  },
  {
    slug: "changelog",
    name: "Changelog",
    description:
      "A changelog with dated entries, tags, media, tag filters and a new since your last visit marker.",
    registry: "changelog",
    image: {
      light: "/templates/changelog-light.webp",
      dark: "/templates/changelog-dark.webp",
    },
    uses: [],
    route: "app/changelog/page.tsx",
    pro: true,
  },
  {
    slug: "onboarding",
    name: "Onboarding",
    description:
      "A multi-step onboarding flow with progress, skippable steps, team invites and a finish screen.",
    registry: "onboarding",
    image: {
      light: "/templates/onboarding-light.webp",
      dark: "/templates/onboarding-dark.webp",
    },
    uses: [],
    route: "app/onboarding/page.tsx",
    pro: true,
  },
  {
    slug: "launch",
    name: "Launch",
    description:
      "A launch page with a waitlist and your place in line, a countdown, a product shot, features, a roadmap and quotes.",
    registry: "launch",
    image: {
      light: "/templates/launch-light.webp",
      dark: "/templates/launch-dark.webp",
    },
    uses: [],
    route: "app/launch/page.tsx",
    pro: true,
  },
];

export const templates = PRO_ENABLED ? ITEMS : [];

export const findTemplate = (slug: string) =>
  templates.find((item) => item.slug === slug);
