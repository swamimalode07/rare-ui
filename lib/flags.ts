// flip a component to true to ship it; while false it is left out of every listing and its page 404s in production
export const COMPONENT_FLAGS: Record<string, boolean> = {
  "/components/orbitlist": true,
  "/components/subscriptioncalendar": true,
  "/components/waitlistenvelope": true,
  "/components/gloworb": true,
  "/components/scratchcard": true,
  "/components/jigsaw": true,
  "/components/mysterytiles": true,
};

export function isReleased(href: string) {
  return COMPONENT_FLAGS[href] !== false;
}
