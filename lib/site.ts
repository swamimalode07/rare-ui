export const SITE_URL = "https://rareui.com";

export const SITE_NAME = "Rare UI";

export const SITE_ALT_NAMES = ["RareUI", "Rare UI Components", "rareui.com"];

export const SITE_TAGLINE = "Rare UI — Rare Animated React Components";

export const SITE_DESCRIPTION =
  "Rare UI (RareUI) is a free, open-source registry of rare animated React components. Built with Tailwind CSS, Motion and the shadcn CLI — copy, paste, and own the code.";

export const SITE_REPO = "https://github.com/swamimalode07/rare-ui";

export const BMC_URL = "https://buymeacoffee.com/swamimalode";

export const LAUNCH_DATE = "2026-06-10";

export const HALLOWEEN_LOGO_ENABLED = true;
export const HALLOWEEN_WEBS_ENABLED = true;
export const DIWALI_LOGO_ENABLED = true;
export const DIWALI_LIGHTS_ENABLED = true;
export const CHRISTMAS_LOGO_ENABLED = false;
export const CHRISTMAS_SNOW_ENABLED = false;
export const CHRISTMAS_SNOWFALL_ENABLED = false;
export const CHRISTMAS_DROP_MODAL_ENABLED = false;

// popups stay off the pages where people read docs, pay, sign in or try a template
const QUIET_PAGES = [
  "/sponsors",
  "/pricing",
  "/docs",
  "/sign-in",
  "/account",
  "/templates",
];

export const isQuietPage = (pathname: string) =>
  QUIET_PAGES.some((page) => pathname.startsWith(page));
