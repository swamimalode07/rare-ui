// true shows rare ui pro and the templates to everyone on the live site, false hides all of it
export const PRO_LIVE = false;

// live dodo links; the build stops if pro is live without both
export const PRO_CHECKOUT = {
  monthly:
    "https://checkout.dodopayments.com/buy/pdt_0NuRh3HhbefT87FVh3c80?quantity=1",
  lifetime:
    "https://checkout.dodopayments.com/buy/pdt_0NuRh35zZiZqmvTKWduDt?quantity=1",
};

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
