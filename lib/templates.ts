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
];

export const templates = PRO_ENABLED ? ITEMS : [];

export const findTemplate = (slug: string) =>
  templates.find((item) => item.slug === slug);
