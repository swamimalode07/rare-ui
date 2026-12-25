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
];

export const templates = PRO_ENABLED ? ITEMS : [];

export const findTemplate = (slug: string) =>
  templates.find((item) => item.slug === slug);
