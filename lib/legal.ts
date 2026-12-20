import { PRO_ENABLED, PRO_PLANS } from "@/lib/pro";
import { SITE_NAME, SITE_REPO, SITE_URL } from "@/lib/site";
import { TIERS } from "@/lib/sponsors";

export type LegalSection = {
  heading: string;
  body?: string[];
  list?: string[];
};

export const SUPPORT_EMAIL = "swamimalodeofficial@gmail.com";

export const BUSINESS_OWNER = "Swami Malode";

export const BUSINESS_COUNTRY = "India";

export const GOVERNING_LAW = `the laws of ${BUSINESS_COUNTRY}`;

export const JURISDICTION = `the courts of ${BUSINESS_COUNTRY}`;

export const DISPUTE_WINDOW = "30 days";

export const PRIVACY_UPDATED = "December 20, 2026";

export const LEGAL_UPDATED = PRO_ENABLED
  ? "December 20, 2026"
  : "October 4, 2026";

export const MERCHANT_NAME = "Dodo Payments";

export const MERCHANT_URL = "https://dodopayments.com";

export const MERCHANT_PRIVACY_URL =
  "https://dodopayments.com/legal/privacy-policy";

export const SUPPORT_RESPONSE = "within 2 business days";

const tierLine = TIERS.map(
  (tier) => `${tier.name} at $${tier.price} per month`,
).join(", ");

const planLine = PRO_PLANS.map(
  (plan) => `${plan.name} at $${plan.price} ${plan.period.replace("/", "per ")}`,
).join(" and ");

// the pro text must stay off the live pages until pro is on sale
const whenPro = <T>(items: T[], otherwise: T[] = []): T[] =>
  PRO_ENABLED ? items : otherwise;

export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    heading: "Who we are",
    body: [
      `${SITE_NAME} is a free, open-source React component registry operated by ${BUSINESS_OWNER}, an independent developer based in ${BUSINESS_COUNTRY}. This policy covers ${SITE_URL}, the component registry served from it, and ${PRO_ENABLED ? "Rare UI Pro accounts, licenses and checkout, and sponsorship" : "the sponsorship checkout linked from it"}.`,
    ],
  },
  {
    heading: "The short version",
    body: [
      "You do not need an account to browse the site or to install a component. The site shows ads and uses analytics. The ad companies may set cookies in your browser. We do not sell your data for money.",
      ...whenPro(
        [
          "You need an account to see your Rare UI Pro plan, manage billing or read pro code on the site. For that we keep your sign-in details, your purchases and your license records.",
          "We also keep what a sponsor gives us in order to be listed, and whatever you write to us directly.",
        ],
        [
          "We also keep what a sponsor gives us in order to be listed, and whatever you write to us directly.",
        ],
      ),
    ],
  },
  {
    heading: "What we collect",
    list: [
      "Usage analytics, through Databuddy: pages you visit, the site you came from, clicks, links you follow out, errors, page speed, browser, device type and approximate location. This is tied to a random ID, not to your name or email.",
      "Ad data, through Carbon Ads: when an ad loads, Carbon Ads and its ad partners, such as Google, receive your IP address, browser details and the page you are on, and may set cookies. They collect this directly. We see only totals, such as views, clicks and earnings.",
      "Free component installs: which component was installed and a scrambled version of the IP address that changes every day. We use this to count installs.",
      "Sponsorship billing details: name, company, billing address, email address and tax identifiers, collected and stored by our payment processor, not by us. We receive only your name or company name, email address, tier and subscription status.",
      ...whenPro([
        "Account details: your email address, and your name, profile picture and the sign-in tokens Google issues if you use Google. We never see your Google password. While you are signed in we also keep your IP address and browser type with your session.",
        "Pro purchases: your email address, plan, whether it is active, and your license key, which we read from our payment processor. Our own database keeps only a scrambled version of the key.",
        "Pro installs: which pro component was requested, when, for which license, and a scrambled version of the IP address. We use this to limit abuse and spot shared keys.",
      ]),
      "Sponsor brand assets: the logo, company name and destination link you send us so we can publish your placement.",
      "Messages you send: anything you include when you email us or message us on X.",
      "Public repository activity: if you open an issue or a pull request, that is handled by GitHub under their terms and is public by design. We do not import it into any other system.",
    ],
  },
  {
    heading: "Ads, cookies and browser storage",
    body: [
      "Ads come from Carbon Ads, part of BuySellAds. Its ad partners may use cookies to measure ads, limit how often you see them, or recognise your browser on other sites. We do not control those cookies. Their use is covered by the privacy policies at https://www.carbonads.net/privacy and https://policies.google.com/privacy.",
      "You can block or delete cookies in your browser settings, or use an ad blocker. The site works without them.",
      "Databuddy does not set cookies. It keeps a random visitor ID in your browser's local storage, and visit details in session storage. Clearing your site data removes them.",
      "Your theme preference and the notices you have closed are kept in your browser on your own device. They are never sent to us.",
      ...whenPro([
        "Signing in sets a cookie that keeps you signed in. It is not used for ads or analytics. If you enter a license key to view pro code, it is kept in your browser's local storage until you remove it or sign out, and is sent only to our server to load the code. A key you connect on your account page is sent to our server and is not kept in your browser.",
      ]),
    ],
  },
  {
    heading: "What we do not collect",
    body: [
      "We never see or store your card number.",
      "Installing a component does not send us your project or your code.",
      ...whenPro([
        "Installing a pro component sends your license key, so we can check your plan.",
      ]),
    ],
  },
  {
    heading: "Payments",
    body: [
      `Payments are processed by ${MERCHANT_NAME} (${MERCHANT_URL}), which acts as the merchant of record. ${MERCHANT_NAME} collects your payment details directly, calculates and remits tax, and issues your invoice. Their handling of your data is governed by their own privacy policy at ${MERCHANT_PRIVACY_URL}.`,
    ],
  },
  {
    heading: "Service providers",
    body: [
      "We rely on a small number of third parties to run the site. We share with them only what their job needs.",
    ],
    list: [
      `${MERCHANT_NAME}: payment processing, subscription billing and invoicing.`,
      "Databuddy: website analytics and install counts.",
      "Carbon Ads (BuySellAds) and its ad partners, including Google: show and measure ads. They also use data for their own purposes, under their own policies.",
      ...whenPro([
        "Cloudflare: runs our login and license server, keeps its server logs, and sends sign-in emails.",
        "Neon: hosts the database of accounts and licenses.",
        "Google: confirms who you are and serves your profile picture, only if you choose to sign in with Google.",
      ]),
      "GitHub: hosts the open-source repository, serves the registry files, and provides the public star count shown on the site. Your browser may ask GitHub for that count directly.",
      "Unavatar: serves the profile pictures on the testimonials page.",
      "Vercel: hosts the site and keeps short-lived server logs, including IP addresses, for security and reliability.",
    ],
  },
  {
    heading: "How we use your information",
    body: [
      ...whenPro([
        "We use account, purchase and install data to sign you in, give you the pro components you paid for, and stop license abuse. We do not use your Google data for anything except your account.",
        "We do this to carry out our contract with you, to meet our legal duties, and for our legitimate interest in keeping the service secure and protecting our work.",
      ]),
      "We use billing and contact details to deliver and support a sponsorship, to send receipts and renewal notices, and to reply to you. We use analytics to understand which components people find useful, to find errors and to decide what to build next. Ads help pay for the free components. We do not use your data to make automated decisions about you.",
      ...whenPro([
        "We may share data when the law requires it, or to enforce our terms. If Rare UI is sold or moves to a new owner, the data moves with it under this policy.",
      ]),
    ],
  },
  {
    heading: "Where your data is processed",
    body: [
      `We operate from ${BUSINESS_COUNTRY} and our providers may process data in the United States, the European Union and other countries. Where personal data is transferred out of your country, it is covered by the safeguards those providers put in place, such as standard contractual clauses.`,
    ],
  },
  {
    heading: "How long we keep it",
    body: [
      ...whenPro([
        "Account, license and install records are kept while you have an account or a license. Email us to delete your account and we remove them, except what we need to meet the law, prevent license abuse or settle a dispute. Deleting your account does not cancel a subscription or bring a refund.",
      ]),
      "Invoice and sponsorship records are kept for as long as tax and accounting law requires, currently up to eight years. Email correspondence is kept while it is useful for support, then deleted. Analytics is kept while it helps us understand how the site is used. The ad companies decide how long they keep their own data.",
    ],
  },
  {
    heading: "Your rights",
    body: [
      `You can ask for a copy of the personal data we hold about you, ask us to correct it, ask us to delete it, or object to a particular use, subject to records we are legally required to keep. Email ${SUPPORT_EMAIL} and we will respond ${PRO_ENABLED ? "" : `${SUPPORT_RESPONSE}, and in any case `}within 30 days.${PRO_ENABLED ? " We may ask you to prove the account is yours first." : ""}`,
      `If your request concerns payment data held by ${MERCHANT_NAME}, we will pass it on to them. For data held by an ad company, contact that company, because we cannot see or delete it. If you are in the EU or the UK and you are not satisfied with our response, you can complain to your local data protection authority.`,
    ],
  },
  {
    heading: "Security",
    body: [
      "The site is served over HTTPS. Payment data is handled entirely by our payment processor on PCI compliant infrastructure. No method of transmission over the internet is completely secure, so we cannot guarantee absolute security.",
    ],
  },
  {
    heading: "Children",
    body: [
      "The site is not directed at children under 16, and we do not knowingly collect their personal data. If you believe a child has given us personal data, email us and we will delete it.",
    ],
  },
  ...whenPro<LegalSection>([], [
    {
      heading: "If we add paid products or accounts",
      body: [
        `${SITE_NAME} is free today, and sponsorship is the only thing we sell. If we later add paid components, licenses, downloads or anything that needs an account, that will introduce new categories of data, such as login credentials, license keys and purchase history.`,
        "We will update this policy, and the date on it, before we start collecting anything new, and we will describe what is collected and why. We will not quietly apply this version of the policy to data it never covered.",
      ],
    },
  ]),
  {
    heading: "Changes to this policy",
    body: [
      "We may update this policy as the site changes. The date at the top always reflects the current version. If a change materially affects an active sponsor or customer, we email them first.",
    ],
  },
  {
    heading: "Contact",
    body: [`Questions about this policy or your data: ${SUPPORT_EMAIL}.`],
  },
];

export const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: "Agreement",
    body: [
      `These terms govern your use of ${SITE_NAME} at ${SITE_URL}, the components published in its registry, and anything you buy from us. The site is operated by ${BUSINESS_OWNER}, an independent developer based in ${BUSINESS_COUNTRY}. By using the site, installing a component, or making a purchase, you accept these terms.`,
      `In these terms, "the registry" means the free components published at ${SITE_REPO}, and "paid offerings" means anything we sell. ${PRO_ENABLED ? "We sell Rare UI Pro and sponsorship." : "Sponsorship is currently the only paid offering."}`,
    ],
  },
  {
    heading: "The registry and its license",
    body: [
      `Every component in the registry is free and installable with the shadcn CLI, published under the MIT License with the Commons Clause condition and an attribution requirement. The full text is in the LICENSE file at ${SITE_REPO}, and that file is what governs. If anything on this site conflicts with it, the LICENSE file wins.`,
      "You may use, modify and ship the components in personal and commercial projects, closed source included. You own the code once it is in your project.",
      `Attribution is required. Any project that ships part of a ${SITE_NAME} component must credit ${SITE_NAME} with a visible link to ${SITE_URL}, somewhere a visitor or user can find it, such as a footer, an about page, a credits screen or a README. The credit and the copyright notice must not be stripped from the source you copied.`,
      "The Commons Clause rules out selling the components themselves. You may not sell, sublicense or redistribute them, whether alone, in a bundle, or as a version ported to another framework, and you may not repackage the registry as a competing component library. Using individual components inside your own application is exactly what they are for.",
      "The license covers the component code. The name Rare UI, the logo and the site design are not: those stay ours, and the license does not grant you rights to them.",
    ],
  },
  {
    heading: "Contributions",
    body: [
      "If you contribute code to the public repository, you confirm you have the right to do so, and you license your contribution under the same license as the rest of the registry, MIT with the Commons Clause and the attribution requirement. You keep the copyright to what you wrote. We may edit, refactor or remove a contribution after it is merged.",
    ],
  },
  ...whenPro<LegalSection>(
    [
      {
        heading: "Rare UI Pro license",
        body: [
          "Rare UI Pro is a set of paid components. We own them, and the license in the public repository does not cover them. Buying a plan gives you a license to use them, not ownership. Components already published free stay under their current license.",
          "Each license is for one person, and you cannot transfer it. You may use and modify pro components in any number of your own personal, commercial and client projects. A client may keep using them as part of the finished project you delivered, but not on their own.",
          "Code you installed while your plan was active can stay in your projects after the plan ends, under these same rules.",
        ],
        list: [
          "Do not resell, share, publish or give away pro source code, changed or not, including in a public repository.",
          "Do not put pro components in a template, theme, UI kit, component library, website builder or code generator that other people can use to build their own projects.",
          "Do not use pro components to build or train anything that competes with Rare UI.",
          "Do not share your license key or account, get around the license check, or download components in bulk to pass them on.",
        ],
      },
      {
        heading: "Rare UI Pro plans and billing",
        body: [
          `Plans are ${planLine}, in US dollars. Tax is added by ${MERCHANT_NAME} at checkout. You must be at least 18, or have a parent or guardian's permission, to buy.`,
          "Monthly renews automatically until you cancel, and covers every pro component available while you are subscribed. Cancel any time from Manage billing in your account, and your license works until the end of the month you paid for. If a payment fails and is not fixed, your license stops working.",
          "Lifetime is one payment. It covers every pro component available now and any we add later, for as long as we offer Rare UI Pro. It does not mean your lifetime or a set number of years.",
          "We may change prices. A new Monthly price applies to your next renewal only after at least 30 days' notice by email.",
          "We may add, change or remove pro components, and we do not promise a number of components or a release schedule. If we close Rare UI Pro, we give at least 30 days' notice so you can install what your plan covers, and we stop all renewals.",
          "Support is by email, as our time allows. It does not include custom work or fixing your project.",
        ],
      },
      {
        heading: "Rare UI Pro refunds",
        body: [
          "You get the full source code as soon as you pay, so sales are final. We do not refund a change of mind, unused time, a forgotten cancellation or a renewal.",
          "The exception is a product that is faulty or not as described. Email us within 7 days of buying Lifetime, or of your first Monthly payment, and tell us what is wrong. If we cannot fix it in a reasonable time, we refund that payment in full.",
          "By buying, you ask for access straight away and accept that, where the law allows, you lose any right to cancel for a change of mind once you have it. Rights that the law does not let you give up still apply.",
          "A refund ends your license, and you must remove pro code from your projects. Please email us before opening a payment dispute. We may pause a license while a dispute is open.",
        ],
      },
      {
        heading: "Ending a license",
        body: [
          "If you break the license rules, we may end your license without a refund, and you must stop using pro components and delete your copies. We may also claim any loss it caused us. If we end a license by mistake, we turn it back on.",
        ],
      },
    ],
    [
      {
        heading: "If we add paid offerings later",
        body: [
          "The registry is free today and we intend to keep the components that are already published free. We may add paid offerings in the future, for example premium components, templates, licenses or hosted services.",
          "A component published under the current license stays under it. Releasing a paid product later does not retroactively change the license of a component you already installed, and does not give us a claim over a project you built with it.",
          "Any paid offering will show its price and any additional product-specific terms at the point of purchase before you pay. These terms apply to it in addition to those.",
        ],
      },
    ],
  ),
  {
    heading: "What sponsorship is",
    body: [
      `Sponsorship is a monthly advertising placement. Your logo and link are shown on the ${SITE_NAME} site and in the README according to the tier you pick, and it funds continued development of the free registry.`,
      "Sponsorship does not buy priority support, custom component development, influence over the roadmap, or any right to the code beyond the license everyone already has.",
    ],
  },
  {
    heading: PRO_ENABLED ? "Sponsorship pricing and billing" : "Pricing and billing",
    body: [
      `Sponsorship tiers are ${tierLine}. Every tier and what it includes is listed on the sponsors page. All prices are in US dollars and are recurring monthly subscriptions.`,
      `Your first payment is charged at checkout and the subscription renews automatically on the same date each month until you cancel. Payments are processed by ${MERCHANT_NAME}, the merchant of record for every purchase. Applicable sales tax, VAT or GST is calculated and added by ${MERCHANT_NAME} at checkout, and you receive an invoice by email for each payment.`,
      "We may change pricing at any time. An active sponsor keeps their current price for as long as the subscription runs without interruption, and we give at least 30 days' notice by email before any change takes effect on renewal.",
    ],
  },
  {
    heading: PRO_ENABLED ? "Sponsorship delivery" : "Delivery",
    body: [
      "After your first payment, send us your logo in SVG or PNG, with a light and a dark version if you have both, and the URL it should link to. We publish your placement within 3 business days of receiving those assets. It stays live for as long as the subscription is active.",
    ],
  },
  {
    heading: PRO_ENABLED
      ? "Sponsorship cancellation and refunds"
      : "Cancellation and refunds",
    body: [
      `You can cancel at any time from the billing portal link in your receipt, or by emailing ${SUPPORT_EMAIL}. Cancelling stops future charges. Your placement stays live until the end of the period you have already paid for, and is then removed.`,
      "If you cancel within 14 days of your first payment, email us and we refund that payment in full. After 14 days, and for renewal payments, charges are not refundable, because the placement has already been delivered for that month.",
      "If we remove your placement early through no fault of yours, or take the site down, we refund the unused part of the month.",
      `${PRO_ENABLED ? "" : "For any future paid offering that is a one-time digital purchase, you can request a full refund within 14 days of purchase if the product is faulty or not as described. "}Refunds are issued to the original payment method by ${MERCHANT_NAME} and usually appear within 5 to 10 business days.`,
    ],
  },
  {
    heading: "Sponsor content",
    body: [
      "You confirm you have the right to license us the logo and marks you send, and you grant us permission to display them for the duration of the sponsorship. If someone brings a claim against us over marks you told us we could use, you cover the cost of dealing with it.",
      "We may decline or remove a sponsorship, with a pro rata refund of the current month, if the brand or destination site involves illegal activity, adult content, gambling, hate speech, malware, or anything that would misrepresent an association with this project. A placement is advertising, not an endorsement.",
    ],
  },
  {
    heading: "Acceptable use",
    body: [
      "Do not attempt to disrupt the site, scrape it in a way that degrades service for others, or use it to distribute malware. We may block access that does.",
      ...whenPro([
        "You are responsible for what you build with our components. If someone brings a claim against us because you broke these terms or the law, you cover the cost of dealing with it.",
      ]),
    ],
  },
  {
    heading: "No warranty",
    body: [
      `The site and every component are provided "as is", without warranty of any kind, express or implied, including merchantability, fitness for a particular purpose and non-infringement. Components are animated interface code, not safety critical software. You are responsible for reviewing and testing anything you install before shipping it.`,
      ...whenPro([
        "We do not promise that the site, sign-in or installs will always be available, or that a component will work with every browser, framework version or project.",
      ]),
    ],
  },
  {
    heading: "Limitation of liability",
    body: [
      "To the extent permitted by law, our total liability for any claim relating to the site, the registry or a purchase is limited to the amount you paid us in the 12 months before the claim, and is zero where you paid us nothing. We are not liable for indirect or consequential loss, including lost profits or lost data.",
      ...whenPro([
        "Nothing in these terms limits liability that the law does not allow us to limit.",
      ]),
    ],
  },
  {
    heading: "Changes to these terms",
    body: [
      "We may update these terms as the project changes. The date at the top reflects the current version. If a change materially affects an active sponsor or customer, we email them before it takes effect on their next renewal. Continuing to use the site after an update means you accept it.",
    ],
  },
  {
    heading: "Resolving a problem",
    body: [
      `Almost everything is fixable by email. If you are unhappy with a placement, a charge or anything else, write to ${SUPPORT_EMAIL} with the details before taking any other step. We will work with you in good faith to sort it out${PRO_ENABLED ? "" : ", and in most cases the answer is simply a refund"}.`,
      `Both sides agree to try to resolve a dispute this way for at least ${DISPUTE_WINDOW} from the day it is raised in writing, before starting any formal proceedings. Nothing here stops either side from going to court sooner where the law gives you that right.`,
    ],
  },
  {
    heading: "Governing law",
    body: [
      `These terms are governed by ${GOVERNING_LAW}, and ${JURISDICTION} have exclusive jurisdiction over any dispute. If you are a consumer, this does not remove protections you have under the law of your own country.`,
    ],
  },
  {
    heading: "Contact",
    body: [
      `For support, billing questions, cancellations or refunds, email ${SUPPORT_EMAIL}. We ${PRO_ENABLED ? "usually reply" : "reply"} ${SUPPORT_RESPONSE}.`,
    ],
  },
];
