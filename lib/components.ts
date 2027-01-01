import { createElement, type ReactNode } from "react";
import { MotionIcon } from "@/components/Description/icons";
import { isReleased } from "@/lib/flags";
import { PRO_REGISTRY, proComponents } from "@/lib/pro";

export type Dependency = {
  name: string;
  icon?: ReactNode;
};

export type ComponentProp = {
  name: string;
  type: string;
  default?: string;
  required?: boolean;
  options?: string[];
  control?: "swatch" | "sound";
  optionColors?: Record<string, string>;
  description: string;
};

export type ComponentCategory =
  | "ai"
  | "navigation"
  | "inputs"
  | "feedback"
  | "display";

export const CATEGORY_LABELS: Record<ComponentCategory, string> = {
  ai: "AI kit",
  navigation: "Navigation",
  inputs: "Inputs",
  feedback: "Feedback",
  display: "Display",
};

export const CATEGORY_ORDER: ComponentCategory[] = [
  "display",
  "ai",
  "navigation",
  "inputs",
  "feedback",
];

export type ComponentItem = {
  name: string;
  href: string;
  category: ComponentCategory;
  isNew?: boolean;
  christmasDrop?: boolean;
  pro?: boolean;
  description?: string;
  registry?: string;
  source?: string;
  preview?: string;
  previewScale?: number;
  featured?: boolean;
  dependencies?: Dependency[];
  interaction?: string;
  usage?: string;
  props?: ComponentProp[];
  credits?: string[];
};

export const REGISTRY_HOMEPAGE = "https://github.com/swamimalode07/rare-ui";
export const REGISTRY_REPO = "swamimalode07/rare-ui";

export const PANEL_INFO = {
  sourceHint:
    "Click the code icon in the top-right corner to view the source code.",
  keepInMind:
    "Most components here are recreations of great work from around the web. I don't claim to be the original creator - this is my attempt to reverse-engineer, replicate, and often add a few extra features. I've tried to credit everyone; if I missed someone, let me know.",
  contactEmail: "swamimalodeofficial@gmail.com",
  contactNote: "Found a bug or issue? Feel free to drop a DM.",
  license: [
    "MIT with the Commons Clause and an attribution requirement. Free to use, modify and ship in personal and commercial projects, closed source included. You own the code once it is in your project.",
    "Credit is required. Any project shipping a Rare UI component must credit Rare UI with a visible link back to rareui.com, in a footer, an about page, a credits screen or a README.",
    "Don't strip the credit or the copyright notice from the source you copied.",
    "Don't sell, sublicense or redistribute the components themselves, on their own, bundled into a template, kit, theme or paid course, or ported to another framework.",
    "Don't republish them. No mirrors, no re-uploads, no listing them as your own work.",
    "Don't repackage the registry as a competing component library.",
    "Don't claim authorship of a component or of Rare UI itself.",
    "The LICENSE file in the repository is the full text and governs. Ask first if your use doesn't fit these rules.",
  ],
} as const;

const allComponents: ComponentItem[] = [
  {
    name: "Folder component",
    href: "/components/foldercomponent",
    category: "display",
    registry: "folder-component",
    description:
      "An animated folder whose cards fan out on hover and lift open on click, with a 3D-tilted flap. Supports color and size (sm/md/lg) props.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/folder-component.tsx`,
    preview: "/componentdemos/foldercomponent.mp4",
    featured: true,
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Hover to fan the cards out, then click to lift the folder open.",
    props: [
      {
        name: "color",
        type: '"black" | "white" | "blue"',
        default: '"black"',
        options: ["black", "white", "blue"],
        control: "swatch",
        optionColors: {
          black: "#000000",
          white: "#ffffff",
          blue: "#50B1FD",
        },
        description:
          "Color theme of the folder, flap, and cards. Each theme sets matching fills, strokes, and inner shadows.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        options: ["sm", "md", "lg"],
        description:
          "Overall scale of the folder. Maps to 0.65× (sm), 1× (md), and 1.35× (lg).",
      },
    ],
    usage: `import { Folder } from "@/components/ui/folder-component",

export function Demo() {
  return <Folder color="blue" size="md" />
}`,
  },
  {
    name: "Bounce sidebar",
    href: "/components/bouncesidebar",
    category: "navigation",
    registry: "bounce-sidebar",
    description:
      "A vertical navigation list with a bouncy, spring-animated active indicator.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/bounce-sidebar.tsx`,
    preview: "/componentdemos/bouncesidebar.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction: "Click any item to spring the bouncing marker over to it.",
    props: [
      {
        name: "items",
        type: "Array<string | { label: string; href?: string } | { label: string; heading: true }>",
        required: true,
        description:
          "Rows rendered as the vertical list. A plain string or an object with a label is a nav item, and href turns it into a link. Add heading: true to render a non-selectable group label the marker skips over.",
      },
      {
        name: "value",
        type: "number",
        description:
          "Active item index for controlled usage. When set, the component won't manage its own state.",
      },
      {
        name: "defaultValue",
        type: "number",
        default: "0",
        description:
          "Initial active index for uncontrolled usage. Ignored when value is provided.",
      },
      {
        name: "onChange",
        type: "(index: number) => void",
        description: "Called with the new index whenever an item is selected.",
      },
      {
        name: "dotColor",
        type: "string",
        default: '"#FC4C01"',
        description:
          "Any CSS color for the bouncing active marker (hex, rgb, hsl, var).",
      },
      {
        name: "className",
        type: "string",
        description: "Extra classes merged onto the root <ul> element.",
      },
    ],
    usage: `import { BounceSidebar } from "@/components/ui/bounce-sidebar"
  
  const items = [
    { label: "General", heading: true },
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
  ]
  
  export function Demo() {
    return <BounceSidebar items={items} dotColor="#FC4C01" />
  }`,
  },
  {
    name: "Hook Sidebar",
    href: "/components/hooksidebar",
    category: "navigation",
    registry: "hook-sidebar",
    description:
      "A vertical navigation list with a dashed rail that marks the active item.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/hook-sidebar.tsx`,
    preview: "/componentdemos/hooksiebarvid.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Click an item to spring the accent rail down to it. Hovering or tabbing to another row draws a second, dimmer rail that stops where the accent one ends.",
    props: [
      {
        name: "items",
        type: "Array<string | { label: string; href?: string }>",
        required: true,
        description:
          "Rows rendered as the vertical list. A plain string or an object with a label is a nav item, and href turns it into a link.",
      },
      {
        name: "label",
        type: "string",
        description:
          "Group title shown above the list, outside the rail. Omit it for a bare list. Also names the nav for screen readers.",
      },
      {
        name: "value",
        type: "number",
        description:
          "Active item index for controlled usage. When set, it wins over both the URL and internal state.",
      },
      {
        name: "defaultValue",
        type: "number",
        default: "0",
        description:
          "Initial active index. Used only when no item has an href and value is not provided.",
      },
      {
        name: "onChange",
        type: "(index: number) => void",
        description: "Called with the new index whenever an item is selected.",
      },
      {
        name: "color",
        type: "string",
        default: '"#FC4C01"',
        description:
          "Any CSS color for the active rail (hex, rgb, hsl, var). The hover rail stays neutral.",
      },
      {
        name: "dashed",
        type: "boolean",
        default: "true",
        description:
          "Draws the rail and its corner as dashes. Set false for a solid line.",
      },
      {
        name: "className",
        type: "string",
        description: "Extra classes merged onto the root <nav> element.",
      },
    ],
    usage: `import { HookSidebar } from "@/components/ui/hook-sidebar"

  // any item with an href makes the rail follow the current route
  const display = [
    { label: "Folder", href: "/folder" },
    { label: "Code block", href: "/codeblock" },
  ]

  const navigation = [{ label: "Gooey nav", href: "/gooeynav" }]

  // one HookSidebar per group, stacked
  export function Demo() {
    return (
      <div className="flex flex-col gap-5">
        <HookSidebar label="Display" items={display} />
        <HookSidebar label="Navigation" items={navigation} />
      </div>
    )
  }`,
  },
  {
    name: "Proximity Sidebar",
    href: "/components/proximitysidebar",
    category: "navigation",
    registry: "proximity-sidebar",
    description:
      "An interactive sidebar with proximity hover effects that appears while scrolling and responds to scroll intensity.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/proximity-sidebar.tsx`,
    preview: "/componentdemos/proximitysidebar.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Scroll through content to track the current section, then move the pointer near dashes to expand them and click to smooth-scroll to a section.",
    props: [
      {
        name: "sections",
        type: 'Array<{ id: string; label: string; kind?: "title" | "subtitle" | "section" | "body"; level?: 1 | 2 | 3 | 4 | 5 | 6 }>',
        required: true,
        description:
          "Ordered section map used for rendering dashes and scroll targeting. Each id must match an element id present in the page.",
      },
      {
        name: "side",
        type: '"left" | "right"',
        default: '"left"',
        options: ["left", "right"],
        description:
          "Pins the minimap to the chosen side and flips dash transform origin accordingly.",
      },
      {
        name: "activeOffset",
        type: "number",
        default: "0.4",
        description:
          "Viewport anchor ratio used to detect the active section while scrolling (0 = top, 1 = bottom).",
      },
      {
        name: "className",
        type: "string",
        description: "Additional classes for the outer nav wrapper.",
      },
    ],
    usage: `import ProximitySidebar, { type ProximitySection } from "@/components/ui/proximity-sidebar"

const sections = [
  { id: "intro", label: "Introduction", level: 1 },
  { id: "setup", label: "Setup", level: 2 },
  { id: "api", label: "API", kind: "section" },
  { id: "faq", label: "FAQ", kind: "body" },
] satisfies ProximitySection[]

export function Demo() {
  return (
    <aside className="sticky top-20 h-[70vh]">
      <ProximitySidebar
        sections={sections}
        side="left"
        activeOffset={0.4}
      />
    </aside>
  )
}`,
    credits: ["Inspired by devouringdetails.com"],
  },
  {
    name: "Duration Picker",
    href: "/components/durationpicker",
    category: "inputs",
    registry: "duration-picker",
    description:
      "A gooey, spring-animated picker for entering a duration in hours and minutes.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/duration-picker.tsx`,
    preview: "/componentdemos/durationpicker.mp4",
    featured: true,
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "figma-squircle" },
      { name: "flubber" },
      { name: "react-use-measure" },
      { name: "@radix-ui/react-slot" },
    ],
    interaction:
      "Click the pen to spring the segments apart and start editing — the hours field is focused for you. Type your values; anything past the ceiling (24 hr / 60 min by default) clamps to the max and shakes so you know it was corrected. Click the tick to confirm and watch the pill merge back into one piece.",
    props: [
      {
        name: "value",
        type: "{ hours: number; minutes: number }",
        description:
          "Controlled value. Pair with onChange and the picker will mirror whatever you pass in. Leave it out to let the component manage its own state.",
      },
      {
        name: "defaultValue",
        type: "{ hours: number; minutes: number }",
        default: "{ hours: 0, minutes: 0 }",
        description:
          "Starting value for uncontrolled usage. Ignored when value is provided.",
      },
      {
        name: "onChange",
        type: "(value: DurationValue) => void",
        description:
          "Fires on every keystroke with the current clamped value — listen here if you want to react while the user types.",
      },
      {
        name: "onConfirm",
        type: "(value: DurationValue) => void",
        description:
          "Fires once with the final value when the tick is clicked. This is usually the one you want for saving.",
      },
      {
        name: "onEditingChange",
        type: "(editing: boolean) => void",
        description:
          "Notifies you when the picker enters or leaves edit mode — handy for blocking navigation or dimming surrounding UI while open.",
      },
      {
        name: "defaultEditing",
        type: "boolean",
        default: "false",
        description: "Render the picker already open in edit mode.",
      },
      {
        name: "maxHours",
        type: "number",
        default: "24",
        description:
          "Ceiling for the hours field. Typing past it clamps to this value and shakes the input.",
      },
      {
        name: "maxMinutes",
        type: "number",
        default: "60",
        description:
          "Ceiling for the minutes field. Same clamp-and-shake behavior as maxHours.",
      },
      {
        name: "hoursLabel",
        type: "string",
        default: '"Hr."',
        description:
          "Text rendered after the hours field — swap it for a translation or a terser 'h'.",
      },
      {
        name: "minutesLabel",
        type: "string",
        default: '"Min."',
        description: "Text rendered after the minutes field.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "Dims the control and blocks entering edit mode. Standard form-field behavior.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes merged onto the root. Every inner part also carries a data-slot attribute (duration-picker, -segment, -input, -toggle) plus data-editing / data-disabled states, so you can restyle from CSS alone.",
      },
    ],
    usage: `"use client"

import DurationPicker, { type DurationValue } from "@/components/ui/duration-picker"
import { useState } from "react"

export function Demo() {
  const [duration, setDuration] = useState<DurationValue>({ hours: 1, minutes: 30 })

  return (
    <DurationPicker
      value={duration}
      onChange={setDuration}                     // fires while typing
      onConfirm={(d) => console.log("saved", d)} // fires when the tick is clicked
    />
  )
}

// Zero-config: it also works fully uncontrolled
// <DurationPicker onConfirm={(d) => console.log("saved", d)} />`,
  },
  {
    name: "Fluid Orb",
    href: "/components/fluidorb",
    category: "ai",
    registry: "fluid-orb",
    description:
      "An animated WebGL orb with drifting fluid shading, inspired by ChatGPT's voice mode.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/fluid-orb.tsx`,
    preview: "/componentdemos/fluidorb.mp4",
    featured: true,
    interaction:
      "Ambient — the color patches drift left, right, up, down and diagonally on their own, blending and reforming with no interaction required. Honors prefers-reduced-motion by holding a still frame.",
    props: [
      {
        name: "color",
        type: "string",
        default: '"#1A73F2"',
        options: ["#1A73F2", "#FF3B30", "#F75001", "#34C759"],
        control: "swatch",
        optionColors: {
          "#1A73F2": "#1A73F2",
          "#FF3B30": "#FF3B30",
          "#F75001": "#F75001",
          "#34C759": "#34C759",
        },
        description:
          "Any hex color for the fluid. The middle and bottom bands are derived from it (a pale tint and the full color), while the top stays white. Defaults to the original blue.",
      },
      {
        name: "size",
        type: "number",
        default: "240",
        description: "Diameter of the orb in pixels.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="fluid-orb").',
      },
    ],
    usage: `import FluidOrb from "@/components/ui/fluid-orb"

export function Demo() {
  return <FluidOrb size={280} color="#F75001" />
}`,
    credits: ["Inspired by chatgpt.com"],
  },
  {
    name: "Scroll Progress",
    href: "/components/scrollprogressindicator",
    category: "navigation",
    registry: "scroll-progress",
    description:
      "A scroll progress pill that tracks reading position and expands into a squircle menu of sections you can jump to.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/scroll-progress.tsx`,
    preview: "/componentdemos/scrollprogress.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Scroll to fill the ring and watch the active section label crossfade in. Click the pill to morph it into a squircle menu, then tap any section to smooth-scroll there. Click outside or press Escape to close.",
    props: [
      {
        name: "sections",
        type: "Array<{ id: string; label: string }>",
        default: "[]",
        description:
          "Ordered sections shown as the reader moves and listed in the menu. Each id must match an element id present in the scrolled content.",
      },
      {
        name: "containerRef",
        type: "React.RefObject<HTMLElement | null>",
        description:
          "Scroll container to track and scroll within. Defaults to the window when omitted.",
      },
      {
        name: "offset",
        type: "number",
        default: "120",
        description:
          "Distance in pixels below the scroller's top edge that a section must cross to be marked active.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes merged onto the fixed root wrapper — use it to reposition the pill.",
      },
    ],
    usage: `"use client"

import { useRef } from "react"
import ScrollProgress from "@/components/ui/scroll-progress"

const sections = [
  { id: "intro", label: "Introduction" },
  { id: "usage", label: "Usage" },
  { id: "faq", label: "FAQ" },
]

export function Demo() {
  const scrollRef = useRef<HTMLElement>(null)

  return (
    <main ref={scrollRef} className="relative h-full overflow-auto">
      <ScrollProgress containerRef={scrollRef} sections={sections} />

      <section id="intro">{/* ... */}</section>
      <section id="usage">{/* ... */}</section>
      <section id="faq">{/* ... */}</section>
    </main>
  )
}

// Tracks the window with no container ref:
// <ScrollProgress sections={sections} />`,
  },
  {
    name: "Rail TOC",
    href: "/components/railtoc",
    category: "navigation",
    registry: "rail-toc",
    description:
      "A table of contents with a paper plane that flies to the section you're reading.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/rail-toc.tsx`,
    preview: "/componentdemos/railtoc.mp4",
    previewScale: 1.12,
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Scroll the content and the paper plane flies along the rail between headings, turning where the rail bends. Scroll back up and it turns around. The rail behind it is solid and each heading it passes fills in; the rest stays dashed. Click any heading to scroll to it.",
    props: [
      {
        name: "items",
        type: "{ id: string; label: string; depth?: number }[]",
        required: true,
        description:
          "Headings in document order. Each id must match an element id in the content. Depth sets the indent level and defaults to 0.",
      },
      {
        name: "containerRef",
        type: "React.RefObject<HTMLElement | null>",
        description:
          "Scroll container to track and scroll within. Defaults to the window when omitted.",
      },
      {
        name: "offset",
        type: "number",
        default: "96",
        description:
          "Distance in pixels below the scroller's top edge where a heading counts as reached. Clicking an item scrolls its heading to this line.",
      },
      {
        name: "indent",
        type: "number",
        default: "14",
        description: "Horizontal step in pixels for each depth level.",
      },
      {
        name: "title",
        type: "string",
        default: '"On this page"',
        description:
          "Text above the list. It also names the navigation for screen readers.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes merged onto the root nav. Inner parts carry data-slot attributes (rail-toc-title, -list, -plane) for styling from CSS.",
      },
    ],
    usage: `"use client"

import { useRef } from "react"
import RailToc, { type RailTocItem } from "@/components/ui/rail-toc"

const items: RailTocItem[] = [
  { id: "install", label: "Installation" },
  { id: "requirements", label: "Prerequisites", depth: 1 },
  { id: "usage", label: "Usage" },
]

export function Docs() {
  const scrollRef = useRef<HTMLElement>(null)

  return (
    <main ref={scrollRef} className="flex h-full gap-12 overflow-auto">
      <article>
        <h2 id="install">Installation</h2>
        <h3 id="requirements">Prerequisites</h3>
        <h2 id="usage">Usage</h2>
      </article>
      <aside className="sticky top-4 h-max">
        <RailToc items={items} containerRef={scrollRef} />
      </aside>
    </main>
  )
}

// tracks the window with no container ref
// <RailToc items={items} />`,
    credits: ["Inspired by pinterest.com/pin/1118863101209303811"],
  },
  {
    name: "Code Block",
    href: "/components/codeblock",
    category: "display",
    registry: "code-block",
    description:
      "A clean code block that builds its entire theme from a single accent color. Pass code and a hex, it does the rest.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/code-block.tsx`,
    preview: "/componentdemos/codeblock.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "prism-react-renderer" },
    ],
    interaction:
      "Pick an accent swatch to re-shade the whole block from that color. Hit the copy button to see it spring into a check.",
    props: [
      {
        name: "code",
        type: "string",
        required: true,
        description: "The source code to render.",
      },
      {
        name: "language",
        type: "string",
        default: '"tsx"',
        description:
          'Prism language id, e.g. "tsx", "css", "json", "bash". Also shown as the tag in the header.',
      },
      {
        name: "accent",
        type: "string",
        default: '"#F75001"',
        options: ["#F75001", "#1A73F2", "#FF3B30", "#34C759"],
        control: "swatch",
        optionColors: {
          "#F75001": "#F75001",
          "#1A73F2": "#1A73F2",
          "#FF3B30": "#FF3B30",
          "#34C759": "#34C759",
        },
        description:
          "Any hex color. The whole theme is shades of it: the darkest shade is the background, tokens are tints of the accent, and the lightest text is always white.",
      },
      {
        name: "mode",
        type: '"auto" | "dark" | "light"',
        default: '"auto"',
        description:
          "Color scheme. Auto follows the page theme (html dark/light class, data-theme, or OS preference). Pass dark or light to pin a palette: dark puts light tints of the accent on a dark surface, light flips the ramp.",
      },
      {
        name: "filename",
        type: "string",
        description:
          "Filename or path shown on the left of the header. Falls back to the language id when omitted.",
      },
      {
        name: "showFrame",
        type: "boolean",
        default: "true",
        description:
          "Toggles the outer layout — background, border, rounded corners, and header. Turn off to render nothing but the highlighted code.",
      },
      {
        name: "showHeader",
        type: "boolean",
        default: "true",
        description:
          "Toggles the header bar. When hidden, the copy button floats over the top-right corner instead. Ignored when showFrame is off.",
      },
      {
        name: "showLineNumbers",
        type: "boolean",
        default: "true",
        description: "Toggles the line-number gutter.",
      },
      {
        name: "showCopyButton",
        type: "boolean",
        default: "true",
        description: "Toggles the copy-to-clipboard button.",
      },
      {
        name: "highlightLines",
        type: "number[]",
        description:
          "Optional 1-based line numbers to highlight with a soft accent wash. Off when omitted.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="code-block") — use it for width and max-height.',
      },
    ],
    usage: `import CodeBlock from "@/components/ui/code-block"

export function Demo() {
  return (
    <CodeBlock
      code={\`const greet = (name: string) => \\\`Hello, \\\${name}!\\\`\`}
      language="ts"
      accent="#F75001"
      filename="greet.ts"
    />
  )
}`,
  },
  {
    name: "Gravity Letters",
    href: "/components/gravityletters",
    category: "display",
    registry: "gravity-letters",
    description:
      "A playful gravity field where letters, numbers, emoji, or any components you pass fall and pile up like real objects.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/gravity-letters.tsx`,
    preview: "/componentdemos/gravityletters.mp4",
    featured: true,
    interaction:
      "Click or tap anywhere to drop a glyph, or press and hold to pour a steady stream. Glyphs tumble as they fall, bounce softly when they land, and pile up into rounded hills. On phones, tilt the device to spill the pile toward the low side. Honors prefers-reduced-motion.",
    props: [
      {
        name: "type",
        type: '"letters" | "numbers" | "both"',
        default: '"letters"',
        options: ["letters", "numbers", "both"],
        description:
          "Which pool to draw from: letters, digits, or both. Ignored when items is set.",
      },
      {
        name: "items",
        type: "React.ReactNode[]",
        description:
          "Your own drop pool: emoji, icons, or any components. Each drop picks a random entry. Overrides type.",
      },
      {
        name: "gravity",
        type: "number",
        default: "800",
        description:
          "Downward acceleration in px/s². Lower is floatier, higher is heavier.",
      },
      {
        name: "size",
        type: "number",
        default: "28",
        description:
          "Base glyph size in pixels. Each drop varies slightly around it.",
      },
      {
        name: "color",
        type: "string",
        default: '"currentColor"',
        options: ["#1A73F2", "#AF52DE", "#FF3B30", "#F75001", "#34C759"],
        control: "swatch",
        optionColors: {
          "#1A73F2": "#1A73F2",
          "#AF52DE": "#AF52DE",
          "#FF3B30": "#FF3B30",
          "#F75001": "#F75001",
          "#34C759": "#34C759",
        },
        description:
          "Glyph color. Defaults to currentColor so it follows your theme.",
      },
      {
        name: "maxGlyphs",
        type: "number",
        default: "Infinity",
        description:
          "Max glyphs kept in the field; past the cap the oldest fade out. Unlimited by default.",
      },
      {
        name: "deviceTilt",
        type: "boolean",
        default: "true",
        description:
          "Tilting a phone spills the pile toward the low side. iOS asks for motion permission on the first tap.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes for the root element. Use it to size the field.",
      },
    ],
    usage: `import GravityLetters from "@/components/ui/gravity-letters"

export function Demo() {
  return (
    <GravityLetters type="letters" className="h-96 w-full rounded-3xl border">
      {/* anything you render inside stays clickable-through */}
      <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
        Click anywhere
      </p>
    </GravityLetters>
  )
}

// Digits instead:
// <GravityLetters type="numbers" />

// Or drop your own content: emoji, icons, any component:
// <GravityLetters items={["🍎", "🍊", "🍇", <Sparkles key="s" className="size-7" />]} />`,
  },
  {
    name: "OTP Input",
    href: "/components/otpinput",
    category: "inputs",
    registry: "otp-input",
    description:
      "A one-time-code input whose characters roll into place behind a caret that slides from slot to slot.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/otp-input.tsx`,
    preview: "/componentdemos/otpinput.mp4",
    featured: true,
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Type to fill each slot and move to the next one. Backspace clears a slot in place, then steps back on the next press. Arrow keys move between slots, and a caret slides along with you. Pasting a code, or letting the phone autofill one from a text message, drops it straight in. Set the status to turn the slots green, or shake them red on a wrong code.",
    props: [
      {
        name: "length",
        type: "number",
        default: "6",
        description:
          "How many boxes to render, so a 4 digit code is length={4}. Any count works.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        options: ["sm", "md", "lg"],
        description:
          "Overall scale of the boxes. Maps to 40px (sm), 48px (md), and 56px (lg), and carries the text, caret, and gaps with it.",
      },
      {
        name: "value",
        type: "string",
        description:
          "The current code. Pass it to control the input yourself; leave it out to let the component track its own state.",
      },
      {
        name: "defaultValue",
        type: "string",
        default: '""',
        description: "Starting code when the input is uncontrolled.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description: "Fires on every edit with the full code so far.",
      },
      {
        name: "onComplete",
        type: "(value: string) => void",
        description: "Fires once the last slot is filled.",
      },
      {
        name: "type",
        type: '"numbers" | "letters" | "both"',
        default: '"numbers"',
        options: ["numbers", "letters", "both"],
        description:
          "Which characters a slot accepts. Anything else is ignored, including on paste.",
      },
      {
        name: "status",
        type: '"idle" | "success" | "error"',
        default: '"idle"',
        options: ["idle", "success", "error"],
        description:
          "Drives the feedback state. Success traces a green ring around each box in turn, error rings them red and shakes the row once.",
      },
      {
        name: "mask",
        type: "boolean",
        default: "false",
        description: "Hides the characters, like a password field.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Blocks input and dims every slot.",
      },
      {
        name: "autoFocus",
        type: "boolean",
        default: "false",
        description: "Focuses the first slot on mount.",
      },
      {
        name: "className",
        type: "string",
        description: "Extra classes for the row that wraps the slots.",
      },
      {
        name: "slotClassName",
        type: "string",
        description: "Extra classes for each slot, for sizing and colors.",
      },
    ],
    usage: `import { useState } from "react"
import OtpInput, { type OtpStatus } from "@/components/ui/otp-input"

export function Demo() {
  const [status, setStatus] = useState<OtpStatus>("idle")

  return (
    <OtpInput
      length={6}
      size="md"
      status={status}
      onChange={() => setStatus("idle")}
      onComplete={(code) => setStatus(checkCode(code) ? "success" : "error")}
    />
  )
}`,
  },
  {
    name: "Password input",
    href: "/components/passwordinput",
    category: "inputs",
    registry: "password-input",
    description:
      "A password field with an eye toggle to show or hide what you type, and a strength meter that shows the password level as you type.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/password-input.tsx`,
    preview: "/componentdemos/passwordinput.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Click the eye to show your password; click again to hide it. Once you start typing, a strength bar slides in below and fills as the password gets stronger.",
    props: [
      {
        name: "value",
        type: "string",
        description:
          "The current password. Pass it to control the input yourself; leave it out to let the component track its own state.",
      },
      {
        name: "defaultValue",
        type: "string",
        default: '""',
        description: "Starting password when the input is uncontrolled.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description: "Fires on every edit with the full password.",
      },
      {
        name: "defaultVisible",
        type: "boolean",
        default: "false",
        description: "Starts with the password shown.",
      },
      {
        name: "onVisibleChange",
        type: "(visible: boolean) => void",
        description: "Fires when the eye shows or hides the password.",
      },
      {
        name: "strength",
        type: "boolean",
        default: "true",
        description:
          "Shows the four step strength bar under the field once there is something typed, labeled Weak, Fair, Good or Strong.",
      },
      {
        name: "placeholder",
        type: "string",
        description: "Text shown while the field is empty.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Blocks input and dims the whole field.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes for the wrapper around the field and the bar.",
      },
      {
        name: "inputClassName",
        type: "string",
        description:
          "Extra classes for the native input. Any other input prop, like name or autoComplete, goes to it as well.",
      },
    ],
    usage: `import { useState } from "react"
import PasswordInput from "@/components/ui/password-input"

export function Demo() {
  const [password, setPassword] = useState("")

  return (
    <PasswordInput
      name="password"
      autoComplete="new-password"
      placeholder="Enter a password"
      value={password}
      onChange={setPassword}
    />
  )
}`,
  },
  {
    name: "Waitlist envelope",
    href: "/components/waitlistenvelope",
    category: "inputs",
    isNew: true,
    christmasDrop: true,
    registry: "waitlist-envelope",
    description:
      "A waitlist email field with an envelope tucked behind it that opens into a letter once you join.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/waitlist-envelope.tsx`,
    preview: "/componentdemos/waitlistenvelope.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Focus the field and the envelope peeks out of its slot. Once your email looks valid, the moving metal rim turns green and the envelope rises further. Submit a bad address and the rim turns red, the field shakes, and the envelope ducks back down. When you join, the button shows a spinner, your email slides into the envelope, the flap swings open, and a card addressed to you slides out.",
    props: [
      {
        name: "onSubmit",
        type: "(email: string) => void | Promise<unknown>",
        description:
          "Called with the trimmed email on a valid submit. Return a promise to show a loading label; a rejection turns the field red and shakes it.",
      },
      {
        name: "placeholder",
        type: "string",
        default: '"Enter your email"',
        description:
          "Text shown while the field is empty, also used as its label.",
      },
      {
        name: "buttonLabel",
        type: "string",
        default: '"Join waitlist"',
        description: "Text on the submit button.",
      },
      {
        name: "pendingLabel",
        type: "string",
        default: '"Joining…"',
        description:
          "Text on the button while onSubmit is still running. The button keeps its width when it swaps.",
      },
      {
        name: "successTitle",
        type: "string",
        default: '"You joined the waitlist."',
        description: "Line printed on the card, under your email.",
      },
      {
        name: "successDescription",
        type: "string",
        default: '"We will let you know when it is your turn."',
        description: "Line shown under the open envelope.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes for the 320px tall wrapper, which caps at 420px wide.",
      },
    ],
    usage: `import WaitlistEnvelope from "@/components/ui/waitlist-envelope"

export function Demo() {
  return (
    <WaitlistEnvelope
      onSubmit={async (email) => {
        const res = await fetch("/api/waitlist", {
          method: "POST",
          body: JSON.stringify({ email }),
        })
        // throwing shakes the field red
        if (!res.ok) throw new Error("failed")
      }}
    />
  )
}`,
  },
  {
    name: "Theme selector",
    href: "/components/themeselector",
    category: "inputs",
    registry: "theme-selector",
    description:
      "A row of miniature app previews, one per theme, with a ring that marks the one you pick.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/theme-selector.tsx`,
    preview: "/componentdemos/themetoggle.mp4",
    interaction:
      "Hover a preview and a faint ring shows around it; click it and a solid ring marks it as selected. Arrow keys move between themes and select as they go; Home and End jump to the first and last.",
    props: [
      {
        name: "themes",
        type: "ThemeOption[]",
        default: "DEFAULT_THEMES",
        description:
          "The themes to show, each with a value, a label and a palette of six colors for its preview. Defaults to dark and light.",
      },
      {
        name: "value",
        type: "string | null",
        description:
          "The selected theme. Pass it to control the selector yourself; leave it out to let the component track its own state. Pass null until your theme is known, like during server rendering, so nothing is selected yet.",
      },
      {
        name: "defaultValue",
        type: "string",
        description:
          "Starting theme when uncontrolled. Falls back to the first theme.",
      },
      {
        name: "onChange",
        type: "(value: string) => void",
        description:
          "Fires with the new value when a different theme is picked.",
      },
      {
        name: "labels",
        type: "boolean",
        default: "true",
        description:
          "Shows each theme's label under its preview, brightened on the selected one.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Blocks selection and dims every preview.",
      },
      {
        name: "className",
        type: "string",
        description: "Extra classes for the row that wraps the previews.",
      },
      {
        name: "itemClassName",
        type: "string",
        description:
          "Extra classes for each preview, for sizing. Each one is w-40 at a 4:3 ratio by default, and everything inside scales with it.",
      },
    ],
    usage: `"use client"

import { useSyncExternalStore } from "react"
import { useTheme } from "next-themes"
import ThemeSelector from "@/components/ui/theme-selector"

const subscribe = () => () => {}

export function Demo() {
  const { resolvedTheme, setTheme } = useTheme()
  // the server can't know the theme, so select nothing until hydration is done
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false)

  return (
    <ThemeSelector
      value={hydrated ? (resolvedTheme ?? null) : null}
      onChange={setTheme}
    />
  )
}

// No theme library? Toggle the class yourself:
// const [theme, setTheme] = useState<string | null>(null)
// useEffect(() => setTheme(localStorage.theme ?? "dark"), [])
// useEffect(() => {
//   if (!theme) return
//   document.documentElement.classList.toggle("dark", theme === "dark")
//   localStorage.theme = theme
// }, [theme])
// <ThemeSelector value={theme} onChange={setTheme} />`,
  },
  {
    name: "Toast",
    href: "/components/toast",
    category: "feedback",
    registry: "toast",
    description:
      "A toast notification with animated status icons, built on Sonner.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/toast.tsx`,
    preview: "/componentdemos/toast.mp4",
    dependencies: [
      { name: "sonner" },
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "figma-squircle" },
    ],
    interaction:
      "Toasts stack in a corner and fan out when you hover them. Each status pops in with its own icon, and a promise toast morphs from a spinner into a check or a cross in place. Swipe one away, press its action, or hover it to show the close button. Honors prefers-reduced-motion.",
    props: [
      {
        name: "toast(title, options)",
        type: "(title: ReactNode, options?: ToastOptions) => string | number",
        description:
          "Shows a plain toast and returns its id. toast.success, toast.error, toast.warning, toast.info and toast.loading take the same arguments and add a status icon.",
      },
      {
        name: "toast.promise",
        type: "(task: Promise<T> | (() => Promise<T>), messages, options?) => Promise<T>",
        description:
          "Shows messages.loading until the task settles, then swaps to messages.success or messages.error in the same toast. Either can be a function of the result.",
      },
      {
        name: "description",
        type: "ReactNode",
        description: "Muted second line under the title.",
      },
      {
        name: "action",
        type: "{ label: string; onClick: () => void }",
        description:
          "A pill button on the right. Clicking it runs onClick and closes the toast.",
      },
      {
        name: "duration",
        type: "number",
        default: "4000",
        description:
          "Milliseconds before the toast closes. Loading toasts stay until updated or dismissed.",
      },
      {
        name: "id",
        type: "string | number",
        description:
          "Reuse an id to update a toast that is already showing instead of adding a new one.",
      },
      {
        name: "dismissible",
        type: "boolean",
        default: "true",
        description: "Shows the close button and allows swiping it away.",
      },
      {
        name: "position",
        type: '"top-left" | "top-center" | "top-right" | "bottom-left" | "bottom-center" | "bottom-right"',
        default: '"bottom-right"',
        description:
          "On Toaster, where the stack sits. Toaster takes the rest of Sonner's Toaster props too, like expand, visibleToasts, offset, duration and hotkey. Dark mode follows your .dark class.",
      },
      {
        name: "gap",
        type: "number",
        default: "10",
        description: "On Toaster, the space in pixels between expanded toasts.",
      },
    ],
    usage: `"use client"

import { Toaster, toast } from "@/components/ui/toast"

const save = () => fetch("/api/save", { method: "POST" })

// mount Toaster once, in your root layout
export function Demo() {
  return (
    <>
      <button
        onClick={() =>
          toast.promise(save(), {
            loading: "Saving",
            success: "Saved",
            error: "Couldn't save",
          })
        }
      >
        Save
      </button>
      <Toaster />
    </>
  )
}`,
    credits: ["Built on Sonner by Emil Kowalski"],
  },
  {
    name: "Subscription calendar",
    href: "/components/subscriptioncalendar",
    category: "display",
    isNew: true,
    christmasDrop: true,
    registry: "subscription-calendar",
    description:
      "A month calendar that marks each renewal day with the service's logo and a colored dot, and opens a sheet listing what renews on that day.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/subscription-calendar.tsx`,
    preview: "/componentdemos/subcalendar.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "lucide-react" },
    ],
    interaction:
      "Click a day and a sheet the size of the calendar fades in from it, listing every renewal that day; the close button or Escape fades it away. With cancelling on, each renewal has a Cancel button that turns the row into a confirmation; confirm and it shows a spinner until the request settles, or press Keep or Escape to back out. The arrows step between months, sliding the grid and rolling the title the way you moved. When selection is on, clicking a day also rings it.",
    props: [
      {
        name: "subscriptions",
        type: "Subscription[]",
        default: "[]",
        description:
          "Each subscription has a date (a Date or a YYYY-MM-DD string) and a name, plus an optional price, icon and color. Days with several renewals show a dot for each, up to three, and the logo of the first.",
      },
      {
        name: "month",
        type: "Date",
        description:
          "The month to show. Pass it with onMonthChange to control navigation yourself; leave it out to let the calendar track its own month.",
      },
      {
        name: "defaultMonth",
        type: "Date",
        description:
          "Starting month when uncontrolled. Defaults to the current month.",
      },
      {
        name: "onMonthChange",
        type: "(month: Date) => void",
        description:
          "Fires with the first day of the new month when an arrow is pressed.",
      },
      {
        name: "expandOnClick",
        type: "boolean",
        default: "true",
        description:
          "Clicking a day opens a full-size sheet listing its renewals. Turn it off to keep clicks for selection and onDayClick only.",
      },
      {
        name: "selectable",
        type: "boolean",
        default: "false",
        description: "Lets a click select a day and ring it.",
      },
      {
        name: "selected",
        type: "Date | null",
        description:
          "The selected day. Pass it to control selection yourself; leave it out to let the calendar track it.",
      },
      {
        name: "defaultSelected",
        type: "Date | null",
        default: "null",
        description: "Starting selection when uncontrolled.",
      },
      {
        name: "onSelect",
        type: "(date: Date, subscriptions: Subscription[]) => void",
        description:
          "Fires when a day is clicked while selectable is on, with what renews that day.",
      },
      {
        name: "onDayClick",
        type: "(date: Date, subscriptions: Subscription[]) => void",
        description:
          "Fires on every day click, whether or not selection is on.",
      },
      {
        name: "onCancel",
        type: "(subscription: Subscription, date: Date) => void | Promise<unknown>",
        description:
          "Adds a Cancel button to each renewal in the day sheet. Return a promise to keep the row spinning until it settles; a rejection shows an error and lets the user retry. Drop the subscription from your list to remove its row, or keep it and the row stays struck through.",
      },
      {
        name: "summaryLabel",
        type: "ReactNode",
        description:
          "Small muted line at the top right, like Monthly spend. Hidden when neither summary prop is set.",
      },
      {
        name: "summaryValue",
        type: "ReactNode",
        description: "Bold value under the summary label, like a total.",
      },
      {
        name: "showNavigation",
        type: "boolean",
        default: "true",
        description: "Shows the previous and next month arrows.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes for the 324px wide wrapper. Any other div prop goes to it as well.",
      },
    ],
    usage: `import { useState } from "react"
import SubscriptionCalendar, {
  type Subscription,
} from "@/components/ui/subscription-calendar"

const subscriptions: Subscription[] = [
  {
    date: "2026-12-07",
    name: "Netflix",
    price: "€7.99",
    icon: <img src="/logos/netflix.svg" alt="" />,
    color: "#e50914",
  },
  {
    date: "2026-12-15",
    name: "Spotify",
    price: "€6.99",
    icon: <img src="/logos/spotify.svg" alt="" />,
    color: "#1ed760",
  },
]

export function Demo() {
  const [month, setMonth] = useState(new Date(2026, 11, 1))

  return (
    <SubscriptionCalendar
      subscriptions={subscriptions}
      month={month}
      onMonthChange={setMonth}
      summaryLabel="Monthly spend"
      summaryValue="€14.98"
    />
  )
}`,
  },
  {
    name: "Orbit list",
    href: "/components/orbitlist",
    category: "display",
    isNew: true,
    christmasDrop: true,
    registry: "orbit-list",
    description:
      "A list wrapped around a tuning dial that turns one item at a time, with a pointer that brings each one forward as it lands.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/orbit-list.tsx`,
    preview: "/componentdemos/timeroller.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "The dial turns on its own. The item that reaches the pointer brightens and slides forward, its tick lights up, and its meta fades in beside it. Hover or focus to pause. Drag, scroll, or use the arrow keys to spin it yourself, and flick to send it further; it always settles on an item. Home and End jump to the first and last item. Click any item to bring it to the pointer. The pointer leans against the spin and swings back when it stops. With sound on, your own turns tick faster and lighter as you speed up, then land with a deeper tap; automatic turns stay silent.",
    props: [
      {
        name: "items",
        type: "(string | OrbitListItem)[]",
        required: true,
        description:
          "The entries around the wheel. Each is a label, or an object with a label, an optional id and optional meta shown beside it when it lands. Short lists repeat to fill the arc.",
      },
      {
        name: "value",
        type: "number",
        description:
          "Index of the item at the pointer. Pass it with onValueChange to control the dial yourself.",
      },
      {
        name: "defaultValue",
        type: "number",
        default: "0",
        description: "Starting index when uncontrolled.",
      },
      {
        name: "onValueChange",
        type: "(index: number) => void",
        description:
          "Fires with the index of the item the wheel is settling on.",
      },
      {
        name: "autoPlay",
        type: "boolean",
        default: "true",
        description:
          "Turns the wheel by one item every interval. Off when the user prefers reduced motion.",
      },
      {
        name: "interval",
        type: "number",
        default: "2400",
        description: "Milliseconds between automatic turns.",
      },
      {
        name: "itemHeight",
        type: "number",
        default: "23",
        description:
          "Spacing between items along the arc, in pixels. The pointer and ticks scale with it, so pair it with your font size.",
      },
      {
        name: "radius",
        type: "number",
        default: "490",
        description:
          "Radius of the wheel in pixels. Smaller values curve the list harder.",
      },
      {
        name: "shift",
        type: "number",
        default: "48",
        description: "How far the landed item slides out, in pixels.",
      },
      {
        name: "accent",
        type: "string",
        default: '"#fc4c01"',
        description: "Color of the pointer, the active tick and the meta.",
      },
      {
        name: "sound",
        type: "boolean",
        default: "false",
        control: "sound",
        description:
          "Taps like a smooth stone as items pass the pointer. Browsers stay silent until the first click or key press on the page.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes for the 440px tall wrapper; set a height or text size here. Any other div prop goes to it as well.",
      },
    ],
    usage: `import { OrbitList } from "@/components/ui/orbit-list"

const cities = [
  { label: "Auckland, New Zealand", meta: "09:41" },
  { label: "Sydney, Australia", meta: "07:41" },
  { label: "New York, USA", meta: "15:41" },
  { label: "Berlin, Germany", meta: "21:41" },
  { label: "Tokyo, Japan", meta: "05:41" },
]

export function Demo() {
  return (
    <OrbitList items={cities} aria-label="World clocks" className="h-[520px]" />
  )
}`,
  },
  {
    name: "Glow Orb",
    href: "/components/gloworb",
    category: "ai",
    isNew: true,
    christmasDrop: true,
    registry: "glow-orb",
    description:
      "A white voice orb with a warm, grainy glow that blooms out from behind its edge as it idles, listens, thinks and speaks.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/glow-orb.tsx`,
    preview: "/componentdemos/gloworb.mp4",
    interaction:
      "Use the controls to switch states. Idle breathes softly. Listening pushes the glow out unevenly with the voice. Thinking gathers the colors into one bright arc that sweeps around the orb. Speaking pulses the glow evenly all round and the orb beats with each syllable. Every change blends smoothly from wherever the glow is.",
    props: [
      {
        name: "state",
        type: '"idle" | "listening" | "thinking" | "speaking"',
        default: '"idle"',
        options: ["idle", "listening", "thinking", "speaking"],
        description: "Which animation the orb plays.",
      },
      {
        name: "level",
        type: "number",
        description:
          "How far the glow blooms while listening or speaking, 0 to 1. Pass your mic or audio level; without it a built-in envelope plays.",
      },
      {
        name: "size",
        type: "number",
        default: "200",
        description:
          "Diameter of the white orb in pixels. The glow spreads past it, so leave room around it.",
      },
      {
        name: "colors",
        type: "string[]",
        default: '["#ff9a2e", "#ffe83d", "#ff5fb4"]',
        description:
          "The glow colors, one drifting lobe each, starting at the top left and going clockwise.",
      },
      {
        name: "rim",
        type: "string",
        default: '"#ff5a0a"',
        description: "Color of the tight ring hugging the orb's edge.",
      },
      {
        name: "labels",
        type: "Partial<Record<GlowOrbState, string>>",
        description: "Text announced to screen readers for each state.",
      },
      {
        name: "children",
        type: "ReactNode",
        description: "Content centered on the orb, such as an icon.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="glow-orb").',
      },
    ],
    usage: `"use client"

import { useState } from "react"
import { GlowOrb, type GlowOrbState } from "@/components/ui/glow-orb"

export function Demo() {
  const [state, setState] = useState<GlowOrbState>("idle")

  return (
    <GlowOrb
      state={state}
      onClick={() => setState(state === "idle" ? "listening" : "idle")}
      className="cursor-pointer"
    />
  )
}

// drive the bloom from your own audio level, 0 to 1
// <GlowOrb state="speaking" level={level} />`,
  },
  {
    name: "GitHub activity",
    href: "/components/githubactivity",
    category: "display",
    registry: "github-activity",
    description:
      "A contribution heatmap with a footer panel that expands over the grid to rank your top repositories.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/github-activity.tsx`,
    preview: "/componentdemos/githubgraphcomponentblack.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Click the chevron to expand the top repositories over the grid, and again to collapse them back into the stack. Hover any cell for its count and date.",
    props: [
      {
        name: "username",
        type: "string",
        description: "The GitHub username you want the data for.",
      },
      {
        name: "contributions",
        type: "Contribution[]",
        default: "[]",
        description: "Your own contribution data, instead of a username.",
      },
      {
        name: "repos",
        type: "RepoContribution[]",
        default: "[]",
        description: "The repositories listed in the footer, highest first.",
      },
      {
        name: "year",
        type: "number",
        description:
          "Year shown in the heading. Defaults to the year of the last contribution.",
      },
      {
        name: "accent",
        type: "string | string[]",
        default: '"#39d353"',
        description: "The color of the contribution squares.",
      },
      {
        name: "cellSize",
        type: "number",
        default: "11",
        description: "Size of each day square in pixels.",
      },
      {
        name: "months",
        type: "number",
        default: "12",
        description: "How many months of history to show.",
      },
      {
        name: "showMonths",
        type: "boolean",
        default: "false",
        description: "Adds a row of month names above the grid.",
      },
      {
        name: "label",
        type: "string",
        default: '"Top contributions in:"',
        description: "Text shown in the footer next to the avatars.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        default: "false",
        description:
          "Starts with the repository panel open. Ignored when open is set.",
      },
      {
        name: "open",
        type: "boolean",
        description:
          "Panel state for controlled usage. When set, the component stops managing its own state.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Called with the next state when the chevron is clicked.",
      },
      {
        name: "className",
        type: "string",
        description: "Extra classes for the card that wraps the grid.",
      },
    ],
    usage: `import GitHubActivity from "@/components/ui/github-activity"

export function Demo() {
  return <GitHubActivity username="swamimalode07" />
}

// or pass everything yourself
<GitHubActivity
  contributions={contributions}
  repos={[{ name: "Zero mail", count: 412, logo: <ZeroIcon /> }]}
  accent={["#0e4429", "#006d32", "#26a641", "#39d353"]}
/>`,
  },
  {
    name: "Emoji reaction",
    href: "/components/emojireaction",
    category: "feedback",
    registry: "emoji-reaction",
    description:
      "A tapback-style reaction button that opens a bar of Apple emoji and sends copies of your pick floating up out of it.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/emoji-reaction.tsx`,
    preview: "/componentdemos/emojireaction.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "react-apple-emojis" },
      { name: "lucide-react" },
      { name: "@radix-ui/react-slot" },
    ],
    interaction:
      "Click the button to pop the emoji bar open, or press and drag straight onto an emoji to pick it in one gesture. Hover an emoji to lift it. Pick one and 5 copies stream up off it, drifting apart, shrinking, and blurring out of focus as they climb. Hold the emoji down to keep them coming. The bar flips below the button when there's no room above, and arrow keys move along it. While it's open the button turns into a cross; click that, click outside, or press Escape to close. The button then shows your last pick.",
    props: [
      {
        name: "emojis",
        type: "string[]",
        default: "5 default faces",
        description:
          "Apple emoji names shown in the bar, hyphenated as on Emojipedia. Anything beyond the five defaults needs emojiData too.",
      },
      {
        name: "emojiData",
        type: "EmojiData",
        description:
          "Emoji name to image map passed to EmojiProvider. Defaults to the five bundled faces; pass react-apple-emojis/src/data.json for the full set.",
      },
      {
        name: "onReact",
        type: "(name: string) => void",
        description:
          "Called with the emoji name every time one is picked, including each repeat while it's held down.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        options: ["sm", "md", "lg"],
        description: "Scale of the button, the bar, and the emoji that fly up.",
      },
      {
        name: "align",
        type: '"left" | "center" | "right"',
        default: '"center"',
        options: ["left", "center", "right"],
        description:
          "Which edge of the bar lines up with the trigger. It still shifts inward when it would run off screen.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "Uses your own child as the trigger instead of the built-in button, so the bar can hang off a message, card, or image.",
      },
      {
        name: "className",
        type: "string",
        description: "Extra classes merged onto the root element.",
      },
    ],
    usage: `import { EmojiReaction } from "@/components/ui/emoji-reaction"

export function Demo() {
  return <EmojiReaction onReact={(name) => console.log(name)} />
}

// or hang the bar off your own element
<EmojiReaction asChild>
  <button className="rounded-2xl bg-card p-4">Nice work</button>
</EmojiReaction>`,
  },
  {
    name: "Notification bell",
    href: "/components/notificationbell",
    category: "feedback",
    registry: "notification-bell",
    description: "An iOS-style notification bell with an unread count badge.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/notification-bell.tsx`,
    preview: "/componentdemos/notification.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "@radix-ui/react-slot" },
    ],
    interaction:
      "Press plus to add a notification, minus to clear one. The bell swings when one lands and the count rolls to the new number. Add a few fast and it swings harder. The badge shrinks away at zero.",
    props: [
      {
        name: "count",
        type: "number",
        default: "0",
        description:
          "Unread total on the badge. The badge is hidden at 0, and fractional or negative values are floored to it.",
      },
      {
        name: "max",
        type: "number",
        default: "99",
        description:
          "Highest number shown. Anything above it displays as the max followed by a plus.",
      },
      {
        name: "variant",
        type: '"count" | "dot"',
        default: '"count"',
        options: ["count", "dot"],
        description:
          "Whether the badge shows the number or a plain dot. The dot appears and leaves on the same counts.",
      },
      {
        name: "size",
        type: "number",
        default: "48",
        description:
          "Diameter of the button in pixels. The bell, badge, and digits are all fractions of it.",
      },
      {
        name: "color",
        type: '"red" | "orange" | "green" | "blue" | "violet"',
        default: '"red"',
        options: ["red", "orange", "green", "blue", "violet"],
        control: "swatch",
        optionColors: {
          red: "#FF3B30",
          orange: "#FF9500",
          green: "#34C759",
          blue: "#007AFF",
          violet: "#AF52DE",
        },
        description:
          "Badge color, from the Apple system palette. Each one swaps to its dark mode variant with the theme.",
      },
      {
        name: "asChild",
        type: "boolean",
        default: "false",
        description:
          "Uses your own child as the trigger instead of the built-in button, so the badge can sit on an avatar or a nav item. Your element should be round for the badge to line up, and the bell swing only runs on the built-in button.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes merged onto the root element. Sizing is set inline from the size prop, so a width or height class here will not take effect.",
      },
    ],
    usage: `import { NotificationBell } from "@/components/ui/notification-bell"

export function Demo() {
  return <NotificationBell count={8} />
}

// or wrap it in your own menu trigger
<DropdownMenuTrigger asChild>
  <NotificationBell count={8} />
</DropdownMenuTrigger>`,
  },
  {
    name: "Step player",
    href: "/components/stepplayer",
    category: "display",
    registry: "step-player",
    description:
      "An iOS-style stepped progress track with a play, pause and replay control. The active step stretches into a bar that fills as it plays.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/step-player.tsx`,
    preview: "/componentdemos/stepplayer.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "flubber" },
    ],
    interaction:
      "Press play to start the sequence. The current step stretches into a bar and fills as it runs, then shrinks to a filled dot when it hands off to the next one. Press again to pause mid-fill; the play icon splits into the pause bars as it goes. At the end it fades into a replay arrow. Steps can be clicked to jump.",
    props: [
      {
        name: "steps",
        type: "number | StepPlayerStep[]",
        default: "4",
        description:
          "How many steps to show. Pass an array to give each one its own duration or label.",
      },
      {
        name: "value",
        type: "number",
        description:
          "Active step index, for controlled use. Leave it out and the component tracks its own index.",
      },
      {
        name: "defaultValue",
        type: "number",
        default: "0",
        description:
          "Step to start on when uncontrolled. Clamped to the last step.",
      },
      {
        name: "onValueChange",
        type: "(value: number) => void",
        description:
          "Fires when the step advances, wraps, or is clicked. Also fires on replay.",
      },
      {
        name: "playing",
        type: "boolean",
        description:
          "Play state, for controlled use. Leave it out to let the button drive it.",
      },
      {
        name: "defaultPlaying",
        type: "boolean",
        default: "false",
        description:
          "Whether the sequence starts running on mount when uncontrolled.",
      },
      {
        name: "onPlayingChange",
        type: "(playing: boolean) => void",
        description:
          "Fires when the button is pressed, and when the last step ends without loop.",
      },
      {
        name: "duration",
        type: "number",
        default: "4000",
        description:
          "Milliseconds each step runs for. A per-step duration overrides it; 0 stops the timer so you can drive the index yourself.",
      },
      {
        name: "loop",
        type: "boolean",
        default: "false",
        description:
          "Wraps back to the first step instead of stopping. The replay button never appears when this is on.",
      },
      {
        name: "onComplete",
        type: "() => void",
        description:
          "Fires when the last step finishes, on every pass when looping.",
      },
      {
        name: "size",
        type: "number",
        default: "48",
        description:
          "Height of the track and button in pixels. Every other dimension is a fixed ratio of it, so the dots, bar, gaps, padding, icon, and tap targets all scale from this one number.",
      },
      {
        name: "showControl",
        type: "boolean",
        default: "true",
        description:
          "Shows the round play button. Turn it off for a track on its own and drive it with the playing prop.",
      },
      {
        name: "controlPosition",
        type: '"left" | "right"',
        default: '"right"',
        options: ["left", "right"],
        description: "Which side of the track the button sits on.",
      },
      {
        name: "speeds",
        type: "number[]",
        default: "[1, 1.5, 2]",
        description:
          "Speeds the time label cycles through when pressed. Pass a single speed to pin it and turn the label back into plain text.",
      },
      {
        name: "onSpeedChange",
        type: "(speed: number) => void",
        description:
          "Called with the new speed each time the label is pressed.",
      },
      {
        name: "seekable",
        type: "boolean",
        default: "false",
        description:
          "Lets a step be clicked to jump to it. The dots keep a finger-sized tap target at every size.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes merged onto the root element. It sizes itself from the size prop, so give it a width only if you want the track wider than its content.",
      },
    ],
    usage: `import { StepPlayer } from "@/components/ui/step-player"

export function Demo() {
  return <StepPlayer steps={5} duration={3000} />
}

// drive your own carousel off the index
<StepPlayer
  steps={slides.length}
  value={index}
  onValueChange={setIndex}
  loop
/>`,
  },
  // {
  //   name: "Family drawer",
  //   href: "/components/familydrawer",
  //   registry: "family drawer",
  //   description:
  //     "A bottom drawer with smooth, morphing transitions between stacked views, inspired by the Family app. Built on Vaul.",
  //   source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/family-drawer.tsx`,
  //   dependencies: [{ name: "motion" }, { name: "vaul" }],
  //   interaction: "Click the trigger to open the drawer and step between views.",
  //   usage: `import FamilyDrawer from "@/components/ui/family-drawer"

  // export function Demo() {
  //   return <FamilyDrawer />
  // }`,
  // },
  {
    name: "Grid Reveal",
    href: "/components/gridreveal",
    category: "ai",
    registry: "grid-reveal",
    description:
      "A loading state for AI images that turns into the real picture when it arrives.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/grid-reveal.tsx`,
    preview: "/componentdemos/imagegen.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Press Generate and the frame opens as four cells, then keeps splitting the biggest one in two until it becomes the picture. Busy parts of the image sharpen first, and a status pill sits in the bottom left until it lands. Honors prefers-reduced-motion by holding a still frame.",
    props: [
      {
        name: "src",
        type: "string | null",
        description:
          "Image to reveal. Keep it null while the image is generating, since the grid only runs while this is empty and a src that is already loaded makes the whole run flash by.",
      },
      {
        name: "alt",
        type: "string",
        description:
          "Describes the finished image for screen readers. The frame is hidden from assistive tech when omitted.",
      },
      {
        name: "progress",
        type: "number",
        description:
          "Position of the wait from 0 to 1, driving how far the grid has split. It holds at 0.72 until the image decodes, and the image landing is what finishes the reveal.",
      },
      {
        name: "aspect",
        type: "number",
        default: "1",
        description:
          "Width divided by height of the frame. The frame fills its parent's width, so constrain the parent to size it.",
      },
      {
        name: "caption",
        type: "string",
        description:
          "Optional status text, shown as a frosted pill in the bottom left of the frame and lit by a slow shimmer. Change it mid-run and the lines crossfade while the pill resizes to suit.",
      },
      {
        name: "estimatedDuration",
        type: "number",
        default: "6000",
        description:
          "Roughly how long the work takes, used to pace the grid when no progress is passed. Overrunning it is fine, the grid keeps creeping instead of stopping.",
      },
      {
        name: "onRevealComplete",
        type: "() => void",
        description: "Fires once the image has fully resolved.",
      },
      {
        name: "onError",
        type: "() => void",
        description:
          "Fires when the image fails to load. Without it a broken src leaves the grid waiting, so use it to show your own fallback.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="grid-reveal").',
      },
    ],
    usage: `"use client"

import { useState } from "react"
import GridReveal from "@/components/ui/grid-reveal"

export function Demo() {
  const [src, setSrc] = useState<string | null>(null)

  async function generate() {
    setSrc(null)                   // null is the waiting state, the grid runs while it is empty
    setSrc(await createImage())    // setting it resolves the grid into the picture
  }

  return (
    // the frame fills its parent, so give the parent a width
    <div className="w-64">
      <GridReveal src={src} alt="Generated image" caption="Creating image" />
      <button onClick={generate}>Generate</button>
    </div>
  )
}

// Passing a src that is already loaded skips the wait, so the run flashes by.
// Pass progress when your API reports it: <GridReveal src={src} progress={job.progress} />`,
  },
  {
    name: "Gooey nav",
    href: "/components/gooeynav",
    category: "navigation",
    registry: "gooey-nav",
    description:
      "A gooey navigation bar that separates the selected item from the group.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/gooey-nav.tsx`,
    preview: "/componentdemos/gooeynav.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Click an item to lift it out of the bar; the rest close back into one piece behind it.",
    props: [
      {
        name: "items",
        type: "(string | { label: string; href?: string; icon?: ReactNode })[]",
        required: true,
        description:
          "Nav entries. A string is a button, an object with href is a link, and icon renders before the label.",
      },
      {
        name: "value",
        type: "number",
        description:
          "Index of the selected item. Pass it to control the nav yourself; leave it out and the nav follows the url when the items have hrefs, and its own state otherwise.",
      },
      {
        name: "defaultValue",
        type: "number",
        default: "0",
        description:
          "Index the nav starts on when it is uncontrolled. Ignored once value is passed, and ignored when an item href matches the current url.",
      },
      {
        name: "onChange",
        type: "(index: number) => void",
        description: "Fires with the index of the item that was clicked.",
      },
      {
        name: "size",
        type: '"xs" | "sm" | "md" | "lg"',
        default: '"md"',
        options: ["xs", "sm", "md", "lg"],
        description:
          "Scale of the bar. Sets the label padding, text size and icon size, and picks the matching separation and radius so the shape stays in proportion. Use xs on phones, where it fits a 360px screen.",
      },
      {
        name: "activeColor",
        type: "string",
        default: '"#FC4C01"',
        description:
          "Fill of the selected tile. The unselected bar follows the theme instead, light grey on light and near black on dark.",
      },
      {
        name: "activeLabelColor",
        type: "string",
        default: '"#ffffff"',
        description:
          "Label color of the selected item. Set it when a light activeColor leaves white text unreadable.",
      },
      {
        name: "separation",
        type: "number",
        description:
          "Gap in pixels that opens on each side of the selected item, which is what pushes the rest of the bar aside. Defaults to the size: 14 (xs), 16 (sm), 20 (md), 24 (lg).",
      },
      {
        name: "radius",
        type: "number",
        description:
          "Corner radius of the tiles in pixels. Only the outer corners of the bar and the corners along an open gap use it; a closed seam sits at 0 so the tiles read as one shape. Defaults to the size: 8 (xs), 10 (sm), 12 (md), 14 (lg).",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="gooey-nav"). The bar sizes to its content and never wraps, so add an overflow container here if it can outgrow its parent.',
      },
    ],
    usage: `"use client"

import { GooeyNav } from "@/components/ui/gooey-nav"

export function Demo() {
  return (
    // hrefs make it track the url on its own, no value needed
    <GooeyNav
      items={[
        { label: "Home", href: "/", icon: <HouseIcon /> },
        { label: "Changelog", href: "/changelog" },
        { label: "About", href: "/about" },
      ]}
    />
  )
}

// strings render buttons instead, for a segmented control:
// <GooeyNav items={["Day", "Week", "Month"]} onChange={setRange} />

// size is a single value, so step it down yourself on small screens:
// <GooeyNav items={items} size={useIsMobile() ? "xs" : "md"} />`,
  },
  {
    name: "Delete button",
    href: "/components/deletebutton",
    category: "inputs",
    registry: "delete-button",
    description:
      "A delete button that asks for confirmation in place, no dialog needed.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/delete-button.tsx`,
    preview: "/componentdemos/deletbutton.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Click the bin to lift its lid open. A panel slides out with a check to confirm and a cross to back out. Escape backs out too. Confirming draws a check where the bin was, backing out settles the bin in place.",
    props: [
      {
        name: "onConfirm",
        type: "() => void",
        description: "Called when the check is pressed.",
      },
      {
        name: "onCancel",
        type: "() => void",
        description:
          "Called when the panel closes without deleting, from the cross, the bin, or Escape.",
      },
      {
        name: "className",
        type: "string",
        description: "Extra classes merged onto the root element.",
      },
    ],
    usage: `"use client"

import { DeleteButton } from "@/components/ui/delete-button"

export function Demo() {
  return <DeleteButton onConfirm={() => remove(id)} />
}`,
  },
  {
    name: "Animated counter",
    href: "/components/animatedcounter",
    category: "display",
    registry: "animated-counter",
    description:
      "A number that counts to its new value on a wheel of digits, like an odometer.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/animated-counter.tsx`,
    preview: "/componentdemos/animatednumbers.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Digits roll up as the number grows and back down as it shrinks, fading in and out at the top and bottom of each window rather than being cut off. A number that keeps changing spins instead of stuttering. The width always matches the number: a place that is gained slides in, one that is lost fades out while the rest close up, and the separators glide along with them.",
    props: [
      {
        name: "value",
        type: "number",
        required: true,
        description:
          "The number to show. Each change animates from whatever is on screen, so it can be updated as often as you like.",
      },
      {
        name: "decimals",
        type: "number",
        default: "0",
        description:
          "How many decimal places to keep, up to 15. The value is rounded to that precision, so the wheels always land on a whole digit.",
      },
      {
        name: "duration",
        type: "number",
        default: "0.6",
        description:
          "Roughly how many seconds a digit takes to settle on its new face. Lower it when the value updates continuously, so the wheels stay close to the number.",
      },
      {
        name: "padStart",
        type: "number",
        default: "1",
        description:
          "Fewest whole digits to show, up to 24, padded with leading zeros. Use it to hold the width steady when the number crosses a power of ten.",
      },
      {
        name: "separator",
        type: "string",
        default: '","',
        description:
          "Character placed every three whole digits. Pass an empty string to group nothing.",
      },
      {
        name: "decimalSeparator",
        type: "string",
        default: '"."',
        description: "Character between the whole and decimal digits.",
      },
      {
        name: "grouping",
        type: '"western" | "indian"',
        default: '"western"',
        options: ["western", "indian"],
        description:
          "Where the separators land. Western groups every three digits, 1,234,567. Indian groups the last three then pairs, 12,34,567.",
      },
      {
        name: "prefix",
        type: "ReactNode",
        description:
          "Rendered before the number, for a currency mark or an icon. It sits outside the wheels and never animates.",
      },
      {
        name: "suffix",
        type: "ReactNode",
        description: "Rendered after the number, for a unit or a percent sign.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="animated-counter"). Size, color, font and weight are all inherited, so style it like text. The digit columns carry data-slot="animated-counter-digit" and the separators data-slot="animated-counter-mark", for reaching either from the root.',
      },
    ],
    usage: `"use client"

import { AnimatedCounter } from "@/components/ui/animated-counter"

export function Revenue({ total }: { total: number }) {
  return <AnimatedCounter value={total} className="text-6xl font-medium" />
}

// money: two decimals and a currency mark that stays put
// <AnimatedCounter value={total} decimals={2} prefix={<span>₹</span>} grouping="indian" />

// fixed width, so a timer never shifts as it rolls over
// <AnimatedCounter value={seconds} padStart={4} separator="" />`,
  },
  {
    name: "Matrix orb",
    href: "/components/matrixorb",
    category: "ai",
    registry: "matrix-orb",
    description:
      "A dot-matrix orb that animates through idle, listening and thinking states.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/matrix-orb.tsx`,
    preview: "/componentdemos/matrixorb.mp4",
    interaction:
      "Use the controls to switch the orb between its idle, listening and thinking states.",
    props: [
      {
        name: "state",
        type: '"idle" | "listening" | "thinking"',
        default: '"idle"',
        options: ["idle", "listening", "thinking"],
        description: "Which animation the orb plays.",
      },
      {
        name: "level",
        type: "number",
        description:
          "How far the orb blooms, 0 to 1. Falls back to a built-in envelope.",
      },
      {
        name: "size",
        type: "number",
        default: "240",
        description: "Diameter of the orb in pixels.",
      },
      {
        name: "color",
        type: "string",
        default: '"#F75001"',
        description: "Any CSS color for the dots.",
      },
      {
        name: "dots",
        type: "number",
        default: "11",
        description: "How many dots across the grid.",
      },
      {
        name: "labels",
        type: "Partial<Record<MatrixOrbState, string>>",
        description: "Caption under the orb, per state.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="matrix-orb").',
      },
    ],
    usage: `"use client"

import { useState } from "react"
import MatrixOrb, { type MatrixOrbState } from "@/components/ui/matrix-orb"

export function Demo() {
  const [state, setState] = useState<MatrixOrbState>("idle")

  return (
    <MatrixOrb
      state={state}
      onClick={() => setState(state === "idle" ? "listening" : "idle")}
      className="cursor-pointer"
    />
  )
}

// drive the bloom yourself with any value from 0 to 1
// <MatrixOrb state="listening" level={level} />`,
  },
  {
    name: "Task list",
    href: "/components/tasklist",
    category: "inputs",
    registry: "task-list",
    description:
      "A checklist that strikes out completed tasks and moves them to the bottom of the list.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/task-list.tsx`,
    preview: "/componentdemos/tasklist.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction: "Click a row to toggle it.",
    props: [
      {
        name: "tasks",
        type: "Task[]",
        description:
          "The rows to show, each one an id, a label, and an optional done flag. Pass this to drive the list yourself.",
      },
      {
        name: "defaultTasks",
        type: "Task[]",
        default: "[]",
        description:
          "The rows to start with when you are not driving the list. The list tracks which ones are done on its own.",
      },
      {
        name: "onTasksChange",
        type: "(tasks: Task[]) => void",
        description:
          "Called with the full list every time a row is ticked or unticked.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        options: ["sm", "md", "lg"],
        description:
          "Row size. Text, circle, padding and radius all scale together, and the circle always matches one line of the label.",
      },
      {
        name: "accent",
        type: "string",
        default: '"#FF5F2E"',
        description:
          "Any CSS color for the filled circle and the focus ring. The strike and the faded text stay grey.",
      },
      {
        name: "onSettled",
        type: "() => void",
        description:
          "On TaskItem only. Fires once a row has finished ticking, which is how TaskList knows when to move it down.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="task-list").',
      },
    ],
    usage: `"use client"

import { TaskList } from "@/components/ui/task-list"

export function Demo() {
  return (
    <TaskList
      defaultTasks={[
        { id: "ship", label: "Ship a new component to the registry", done: true },
        { id: "preview", label: "Record a preview for the gallery" },
        { id: "star", label: "Star Rare UI" },
      ]}
    />
  )
}

// one row on its own, no list around it
// <TaskItem label="Star Rare UI" size="sm" onCheckedChange={setDone} />`,
  },
  {
    name: "Voice note",
    href: "/components/voicenote",
    category: "display",
    registry: "voice-note",
    description:
      "A voice message bar with a scrubbable waveform and a play control.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/voice-note.tsx`,
    preview: "/componentdemos/voicenote.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Press play to start. The play triangle splits into the pause bars, the waveform fills from the left, and soft lights circle the inside edge of the bar. Pause and they wind down to a stop. Drag across the waveform to scrub, or focus it and use the arrow keys. Press the time to change playback speed.",
    props: [
      {
        name: "src",
        type: "string",
        description:
          "URL of the audio file to play. Without it the bar runs on a timer, which is what the demo above does.",
      },
      {
        name: "duration",
        type: "number",
        default: "53",
        description:
          "Length of the clip in seconds. Ignored once a real file reports its own duration.",
      },
      {
        name: "waveform",
        type: "number[]",
        description:
          "Bar heights from 0 to 1. Leave it out and the bars are generated from the seed.",
      },
      {
        name: "bars",
        type: "number",
        default: "40",
        description:
          "How many bars to generate. They share the width evenly, so more bars means thinner bars.",
      },
      {
        name: "seed",
        type: "number",
        default: "7",
        description:
          "Picks which generated waveform you get. The same seed always draws the same bars.",
      },
      {
        name: "playing",
        type: "boolean",
        description:
          "Drives playback yourself. Leave it out and the bar tracks its own state.",
      },
      {
        name: "defaultPlaying",
        type: "boolean",
        default: "false",
        description:
          "Whether the bar starts playing when you are not driving it.",
      },
      {
        name: "onPlayingChange",
        type: "(playing: boolean) => void",
        description: "Called whenever playback starts or stops.",
      },
      {
        name: "onEnded",
        type: "() => void",
        description:
          "Called when the clip reaches the end, just after the bar rewinds to the start.",
      },
      {
        name: "accent",
        type: "string",
        default: '"#FC4C01"',
        options: ["#FC4C01", "#1A73F2", "#4ADE80"],
        control: "swatch",
        optionColors: {
          "#FC4C01": "#FC4C01",
          "#1A73F2": "#1A73F2",
          "#4ADE80": "#4ADE80",
        },
        description:
          "Any hex color for the light behind the bar. The waveform itself stays neutral.",
      },
      {
        name: "size",
        type: '"sm" | "md" | "lg"',
        default: '"md"',
        options: ["sm", "md", "lg"],
        description:
          "Bar size. Height, control, bar width and text all scale together.",
      },
      {
        name: "speeds",
        type: "number[]",
        default: "[1, 1.5, 2]",
        description:
          "Speeds the time label cycles through when pressed. Pass a single speed to pin it and turn the label back into plain text.",
      },
      {
        name: "onSpeedChange",
        type: "(speed: number) => void",
        description:
          "Called with the new speed each time the label is pressed.",
      },
      {
        name: "seekable",
        type: "boolean",
        default: "true",
        description:
          "Whether the waveform can be scrubbed. The arrow keys move 5 seconds at a time, Home and End jump to the ends. Off removes both the pointer and the keyboard seeking.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="voice-note"). Set the width here.',
      },
      {
        name: "children",
        type: "ReactNode",
        description:
          "On VoiceNoteGroup only. Wrap several bars in it and starting one stops the rest, the way a chat thread behaves.",
      },
    ],
    usage: `"use client"

import { VoiceNote } from "@/components/ui/voice-note"

export function Demo() {
  return <VoiceNote src="/audio/note.mp3" className="w-[340px]" />
}

// no file yet: pass a length and it runs on a timer
// <VoiceNote duration={53} accent="#2563EB" />

// wrap a thread in VoiceNoteGroup and starting one stops the rest
// <VoiceNoteGroup>
//   <VoiceNote src="/audio/first.mp3" />
//   <VoiceNote src="/audio/second.mp3" />
// </VoiceNoteGroup>`,
  },
  {
    name: "FAQ",
    href: "/components/faq",
    category: "display",
    registry: "faq",
    description:
      "An FAQ styled as a message thread, with each answer sent as a reply bubble.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/faq.tsx`,
    preview: "/componentdemos/faqcomponent.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Click a question to open its answer, and click it again to close it. Arrow keys move between questions.",
    props: [
      {
        name: "items",
        type: "FaqItem[]",
        required: true,
        description:
          "The questions, each one an id, a question, and an answer.",
      },
      {
        name: "value",
        type: "string | null",
        description:
          "Id of the open question. Pass this to control which one is open.",
      },
      {
        name: "defaultValue",
        type: "string | null",
        default: "null",
        description: "Id of the question open on first render.",
      },
      {
        name: "onValueChange",
        type: "(value: string | null) => void",
        description:
          "Called with the open id, or null, every time a question opens or closes.",
      },
      {
        name: "accent",
        type: "string",
        default: '"#FC4C01"',
        description: "Any CSS color for the answer bubbles.",
      },
      {
        name: "avatar",
        type: "ReactNode",
        default: "Rare UI logo",
        description:
          "Your logo or image, shown in a circle beside each answer. Pass null to hide it.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="faq").',
      },
    ],
    usage: `"use client"

import { Faq } from "@/components/ui/faq"

export function Demo() {
  return (
    <Faq
      items={[
        {
          id: "free",
          question: "Is it free?",
          answer: "Yes, for personal and commercial projects.",
        },
        {
          id: "install",
          question: "How do I install a component?",
          answer: "Add it with the shadcn CLI.",
        },
      ]}
    />
  )
}`,
  },
  {
    name: "Web Search",
    href: "/components/websearch",
    category: "ai",
    registry: "web-search",
    description:
      "The sources behind an AI answer, shown as a search pill, source cards, a streaming answer, and inline citations.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/web-search.tsx`,
    preview: "/componentdemos/websearch.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Press Replay to watch a search run and the answer type itself out. Hover the favicons to fan them out, and hover a citation to preview its source.",
    props: [
      {
        name: "sources",
        type: "WebSource[]",
        required: true,
        description:
          "The results, each an id, a title, and a url, plus an optional snippet and favicon. Without a favicon, a colored letter stands in.",
      },
      {
        name: "status",
        type: '"searching" | "done"',
        default: '"done"',
        options: ["searching", "done"],
        description:
          "Searching shimmers the label and holds empty slots for results still on the way.",
      },
      {
        name: "query",
        type: "string",
        description: "Shown in the label while searching.",
      },
      {
        name: "label",
        type: "string",
        description:
          'Replaces the label. By default it reads "Searching the web", then "Searched 6 sites".',
      },
      {
        name: "progress",
        type: "number",
        description:
          "How far the search is, 0 to 1, drawn as the ring around the globe. Leave it out and the ring fills a step with each source.",
      },
      {
        name: "linked",
        type: "boolean",
        default: "true",
        description:
          "Whether cards and citations open their source in a new tab. Turn it off to keep visitors on the page; the previews still work.",
      },
      {
        name: "open",
        type: "boolean",
        description:
          "Pass this to control whether the cards show. Pair it with onOpenChange.",
      },
      {
        name: "defaultOpen",
        type: "boolean",
        default: "true",
        description: "Whether the cards show on first render.",
      },
      {
        name: "onOpenChange",
        type: "(open: boolean) => void",
        description: "Called each time the cards show or hide.",
      },
      {
        name: "play",
        type: "boolean",
        default: "true",
        description:
          "On WebSearchAnswer only. Starts typing the answer. Paragraphs, lists, and bold text are typed into; citations land whole. Children that grow later are typed in as they arrive.",
      },
      {
        name: "speed",
        type: "number",
        default: "80",
        description:
          "On WebSearchAnswer only. Average characters per second. A long backlog types faster so a live stream never falls behind.",
      },
      {
        name: "onComplete",
        type: "() => void",
        description:
          "On WebSearchAnswer only. Called once the last character is typed.",
      },
      {
        name: "source",
        type: "WebSource",
        description:
          "On WebSearchCitation only. The source the inline chip links to and previews.",
      },
      {
        name: "index",
        type: "number",
        description:
          "On WebSearchCitation only. A number shown after the site name, for numbered references.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="web-search", with data-status). The width defaults to 560px.',
      },
    ],
    usage: `"use client"

import {
  WebSearch,
  WebSearchAnswer,
  WebSearchCitation,
} from "@/components/ui/web-search"

const sources = [
  {
    id: "mdn",
    title: "prefers-reduced-motion",
    url: "https://developer.mozilla.org/docs/Web/CSS/@media/prefers-reduced-motion",
    snippet: "Detects if the user asked for less motion.",
  },
]

export function Answer() {
  return (
    <div>
      <WebSearch sources={sources} />
      <WebSearchAnswer>
        Turn animations off when the user asks for less motion{" "}
        <WebSearchCitation source={sources[0]} />.
      </WebSearchAnswer>
    </div>
  )
}

// while results stream in, pass status="searching" and grow the array`,
  },
  {
    name: "Inline AI Status",
    href: "/components/aistatus",
    category: "ai",
    registry: "ai-status",
    description:
      "An inline status that shows what an AI is doing, from thinking and researching to writing and done.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/ai-status.tsx`,
    preview: "/componentdemos/aistatus.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "react-use-measure" },
    ],
    interaction:
      "Press Replay to watch a reply go from thinking to done. Each state brings its own animated icon and a shimmering label, and the answer appears once it finishes.",
    props: [
      {
        name: "state",
        type: '"thinking" | "researching" | "analyzing" | "writing" | "done" | "error" | string',
        default: '"thinking"',
        description: "A built-in state or any key from states.",
      },
      {
        name: "states",
        type: "Record<string, { label?: string | ((elapsed?: string) => string); icon?: ReactNode; active?: boolean }>",
        description:
          "Adds custom states or overrides built-in ones, each with a label, icon, and active flag.",
      },
      {
        name: "label",
        type: "string",
        description: "Replaces the text for the current state.",
      },
      {
        name: "icon",
        type: "ReactNode",
        description: "Replaces the icon for the current state.",
      },
      {
        name: "detail",
        type: "string",
        description: 'Muted text after the label, like "12 sources".',
      },
      {
        name: "favicon",
        type: "string | ReactNode",
        description:
          "A small logo before the detail, as an image url or element.",
      },
      {
        name: "timer",
        type: "boolean",
        default: "true",
        description: "Shows how many seconds the run has taken.",
      },
      {
        name: "elapsed",
        type: "number",
        description: "Seconds to show instead of the built-in count.",
      },
      {
        name: "shimmer",
        type: "boolean",
        description: "Forces the label shimmer on or off.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="ai-status").',
      },
    ],
    usage: `"use client"

import { AiStatus, AiStatusIcon } from "@/components/ui/ai-status"

export function Status({ step }: { step: string }) {
  return (
    <AiStatus
      state={step}
      detail="12 sources"
      states={{
        // a custom state that reuses a built-in icon
        browsing: { label: "Browsing", icon: <AiStatusIcon state="researching" /> },
        // a custom state with your own svg
        coding: {
          label: "Writing code",
          icon: (
            <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M8 6l-6 6 6 6M16 6l6 6-6 6" />
            </svg>
          ),
        },
        // override a built-in label
        done: { label: (time) => (time ? \`Answered in \${time}\` : "Answered"), active: false },
      }}
    />
  )
}`,
  },
  {
    name: "AI Prompt Box",
    href: "/components/promptbox",
    category: "ai",
    registry: "prompt-box",
    description:
      "A chat input where how long you hold send sets how hard the AI thinks.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/prompt-box.tsx`,
    preview: "/componentdemos/promptbox.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Type a prompt and tap send or press Enter to send it. Hold either one instead to charge it: the button fills with color and the bars light up as it climbs from Quick to Think to Think deeply. Letting go sends at that level. Press Escape or drag off the button to cancel a charge. When you send, the words rise out of the box.",
    props: [
      {
        name: "onSubmit",
        type: "(prompt: string, effort: PromptEffort) => void",
        description:
          "Called on send with the trimmed prompt and the effort it was charged to. A tap sends at the first effort.",
      },
      {
        name: "efforts",
        type: "PromptEffort[]",
        default: "Quick, Think, Think deeply",
        description:
          "The levels a hold climbs through, each an id, a label, and an optional hex color. Each level takes 650ms; pass one level to turn charging off.",
      },
      {
        name: "status",
        type: '"idle" | "streaming"',
        default: '"idle"',
        options: ["idle", "streaming"],
        description:
          "Streaming turns the send button into a stop button, ringed in the color of the effort it was sent at. You can still type, but sending waits until it is idle.",
      },
      {
        name: "onStop",
        type: "() => void",
        description: "Called when the stop button is pressed while streaming.",
      },
      {
        name: "placeholder",
        type: "string | string[]",
        default: '"Ask anything"',
        description:
          "Pass an array to rotate through them every 3.2 seconds while the box is empty.",
      },
      {
        name: "hint",
        type: "ReactNode",
        default: '"Hold to think harder"',
        description:
          "Shown next to the send button once there is text. Pass null to hide it.",
      },
      {
        name: "actions",
        type: "ReactNode",
        description:
          "Buttons for the left side of the bottom row, like attach or web search.",
      },
      {
        name: "value",
        type: "string",
        description:
          "Pass this to control the text. Pair it with onValueChange.",
      },
      {
        name: "defaultValue",
        type: "string",
        default: '""',
        description: "The text on first render.",
      },
      {
        name: "onValueChange",
        type: "(value: string) => void",
        description: "Called with the new text on every edit, and with an empty string after a send.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description: "Dims the box and blocks typing and sending.",
      },
      {
        name: "inputRef",
        type: "Ref<HTMLTextAreaElement>",
        description:
          "A ref to the textarea, for focusing it after a send or on page load.",
      },
      {
        name: "inputProps",
        type: "TextareaHTMLAttributes",
        description:
          "Extra props for the textarea, like name, id, autoFocus, or maxLength. Its key and blur handlers run before the box's own; call preventDefault in onKeyDown to stop Enter from sending.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="prompt-box", with data-status). The width defaults to 560px, and the text grows to 192px before it scrolls.',
      },
    ],
    usage: `"use client"

import { useState } from "react"
import { PromptBox, type PromptBoxStatus } from "@/components/ui/prompt-box"

export function Chat() {
  const [status, setStatus] = useState<PromptBoxStatus>("idle")

  return (
    <PromptBox
      status={status}
      placeholder={["Ask anything", "Plan a weekend in Kyoto"]}
      onSubmit={async (prompt, effort) => {
        setStatus("streaming")
        // effort.id is "quick", "think", or "deep"
        await sendToModel(prompt, effort.id)
        setStatus("idle")
      }}
      onStop={() => setStatus("idle")}
    />
  )
}`,
  },
  {
    name: "Streaming Response",
    href: "/components/streamingresponse",
    category: "ai",
    registry: "streaming-response",
    description:
      "An AI reply that develops into focus word by word, with markdown, a quiet caret, and a reply bar.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/streaming-response.tsx`,
    preview: "/componentdemos/streamingresponse.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "lucide-react" },
    ],
    interaction:
      "Press Replay to watch the answer arrive. Words arrive in small uneven bursts like a real model, pausing briefly at commas and full stops, and each burst sharpens out of a soft blur behind a small dot that glides along the line. Bold, code, lists, and links are formatted the moment they appear, never as raw symbols. Press Stop to cut it off. Once it finishes, copy it, retry it, or rate it.",
    props: [
      {
        name: "text",
        type: "string",
        required: true,
        description:
          "Everything received so far. Pass the growing string as it streams; markdown is supported.",
      },
      {
        name: "status",
        type: '"streaming" | "done" | "stopped"',
        default: '"done"',
        options: ["streaming", "done", "stopped"],
        description:
          "Streaming reveals text as it arrives. Done finishes revealing what is left. Stopped freezes on what was shown.",
      },
      {
        name: "speed",
        type: "number",
        default: "8",
        description:
          "Average words per second once caught up. It speeds up while behind, so bursts never pile up.",
      },
      {
        name: "ink",
        type: "string",
        description:
          "An optional color new words land in before they settle to the text color, also used for the dot. Unset, everything stays monochrome.",
      },
      {
        name: "actions",
        type: "boolean",
        default: "true",
        description: "Shows copy and rating buttons once the reply settles.",
      },
      {
        name: "onRetry",
        type: "() => void",
        description: "Adds a retry button that calls this.",
      },
      {
        name: "onFeedback",
        type: '(feedback: "up" | "down" | null) => void',
        description:
          "Called when a thumb is pressed, with null when it is pressed again to clear it.",
      },
      {
        name: "defaultFeedback",
        type: '"up" | "down" | null',
        default: "null",
        description: "The rating to show on first render, like one saved earlier.",
      },
      {
        name: "onCopy",
        type: "(text: string) => void",
        description:
          "Called with the copied text. After a stop, only the part that was shown is copied.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="streaming-response", with data-status). Font and color come from the parent.',
      },
    ],
    usage: `"use client"

import { StreamingResponse } from "@/components/ui/streaming-response"

export function Reply({ text, done, onRetry }: { text: string; done: boolean; onRetry: () => void }) {
  return (
    <StreamingResponse
      // text grows as tokens arrive, like useChat's message content
      text={text}
      status={done ? "done" : "streaming"}
      onRetry={onRetry}
      onFeedback={(rating) => console.log(rating)}
    />
  )
}`,
  },
  {
    name: "Model Picker",
    href: "/components/modelpicker",
    category: "ai",
    registry: "model-picker",
    description:
      "A model switcher for AI chat inputs that unfolds out of its own pill into a searchable list.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/model-picker.tsx`,
    preview: "/componentdemos/modelpicker.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
      { name: "lucide-react" },
    ],
    interaction:
      "Click the pill and the list unfolds around it, with the current model staying exactly where the pill was. Hover or use the arrow keys and a soft highlight slides along, while the footer shows what that model is good at. Type to filter. Pick one and the list folds away around it, carrying that row down into the pill. Escape or a click outside folds it back onto the current model.",
    props: [
      {
        name: "models",
        type: "PickerModel[]",
        required: true,
        description:
          "The models to list, in order. Each has an id and name, plus an optional provider to group by, icon, description, and speed and intelligence from 1 to 5.",
      },
      {
        name: "value",
        type: "string",
        description: "The selected model id, for controlled use.",
      },
      {
        name: "defaultValue",
        type: "string",
        description: "The model selected on first render. Defaults to the first model.",
      },
      {
        name: "onChange",
        type: "(id: string) => void",
        description: "Called with the new id when a different model is picked.",
      },
      {
        name: "searchable",
        type: "boolean",
        default: "true",
        description: "Shows a search field at the top of the list.",
      },
      {
        name: "className",
        type: "string",
        description:
          'Extra classes merged onto the root element (data-slot="model-picker").',
      },
    ],
    usage: `"use client"

import { useState } from "react"
import { ModelPicker, type PickerModel } from "@/components/ui/model-picker"

const models: PickerModel[] = [
  { id: "opus", name: "Claude Opus 5.5", provider: "Anthropic", description: "Most capable", speed: 2, intelligence: 5 },
  { id: "sonnet", name: "Claude Sonnet 5.5", provider: "Anthropic", description: "Smart and quick", speed: 4, intelligence: 4 },
  { id: "haiku", name: "Claude Haiku 5.5", provider: "Anthropic", description: "Fastest", speed: 5, intelligence: 3 },
]

export function Toolbar() {
  const [model, setModel] = useState("opus")
  return <ModelPicker models={models} value={model} onChange={setModel} />
}`,
  },
  {
    name: "Scratch card",
    href: "/components/scratchcard",
    category: "display",
    isNew: true,
    registry: "scratch-card",
    description:
      "A grained metal scratch card with a latex strip you rub off with a finger or cursor to uncover a code.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/scratch-card.tsx`,
    preview: "/componentdemos/scratchcard.mp4",
    dependencies: [{ name: "lucide-react" }],
    interaction:
      "Rub the grey strip and it comes off in rough streaks, like a coin edge. Once enough is cleared the rest fades, the code sharpens, and a light sweeps across the card. Click anywhere on the code to copy it. On a keyboard, focus the strip and press Enter.",
    props: [
      {
        name: "children",
        type: "ReactNode",
        description:
          "The code under the strip. It is in the page before the reveal, so check real prizes on your server.",
      },
      {
        name: "brand",
        type: "ReactNode",
        description:
          "Printed in the top left corner, such as a logo. It prints in white.",
      },
      {
        name: "label",
        type: "ReactNode",
        default: '"Scratch to reveal your code"',
        description:
          "Small line printed above the strip.",
      },
      {
        name: "revealedLabel",
        type: "ReactNode",
        default: '"Your code"',
        description:
          "Replaces the label once the code is showing.",
      },
      {
        name: "copyValue",
        type: "string",
        description:
          "Text put on the clipboard when the code is clicked. Leave it out to turn copying off.",
      },
      {
        name: "color",
        type: "string",
        default: '"#0f8f5b"',
        options: ["#0f8f5b", "#b98f35", "#3a3d42", "#b5603a", "#2348c7"],
        control: "swatch",
        optionColors: {
          "#0f8f5b": "#0f8f5b",
          "#b98f35": "#b98f35",
          "#3a3d42": "#3a3d42",
          "#b5603a": "#b5603a",
          "#2348c7": "#2348c7",
        },
        description:
          "Any CSS color for the metal. The pattern, light and edge follow it. The print stays white, so mid to deep colors read best.",
      },
      {
        name: "brushSize",
        type: "number",
        default: "24",
        description:
          "Width of a scratch in pixels.",
      },
      {
        name: "threshold",
        type: "number",
        default: "0.6",
        description:
          "Share of the strip to clear, from 0 to 1, before the rest fades.",
      },
      {
        name: "revealed",
        type: "boolean",
        description:
          "Controls the reveal yourself. Set it back to false for a fresh strip.",
      },
      {
        name: "defaultRevealed",
        type: "boolean",
        default: "false",
        description:
          "Starts with the strip already gone when uncontrolled.",
      },
      {
        name: "onReveal",
        type: "() => void",
        description:
          "Called once when the user clears enough of the strip.",
      },
      {
        name: "disabled",
        type: "boolean",
        default: "false",
        description:
          "Blocks scratching and dims the card.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes for the root, which is 320px wide by default.",
      },
    ],
    usage: `import ScratchCard from "@/components/ui/scratch-card"

export function Demo() {
  return (
    <ScratchCard brand="Acme" color="#b98f35" copyValue="RARE-2026">
      RARE-2026
    </ScratchCard>
  )
}`,
  },
  {
    name: "Jigsaw",
    href: "/components/jigsaw",
    category: "display",
    isNew: true,
    registry: "jigsaw",
    description:
      "A jigsaw puzzle cut from any image, with a tray of pieces to drag into place.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/jigsaw.tsx`,
    preview: "/componentdemos/jigsaw.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "The picture is shown whole for a moment, then breaks up and tumbles into the tray. Pick a piece up from the tray and it grows, straightens and swings from where you hold it. Let go near the right slot and it presses in flush, nudging the pieces beside it. In the wrong slot it sits askew, it is outlined in red, and it shakes and hops back to the tray. You can also tap a piece and then tap a slot. Once every piece is in, the seams fade from corner to corner and the picture is whole. On a keyboard, press Enter to pick a piece up, move it with the arrow keys, and press Enter again to place it.",
    props: [
      {
        name: "image",
        type: "string",
        required: true,
        description:
          "URL of the picture to cut up. It is cropped to fill the board.",
      },
      {
        name: "alt",
        type: "string",
        required: true,
        description:
          "Describes the picture to screen readers.",
      },
      {
        name: "rows",
        type: "number",
        default: "3",
        description:
          "Number of rows.",
      },
      {
        name: "cols",
        type: "number",
        default: "3",
        description:
          "Number of columns.",
      },
      {
        name: "seed",
        type: "number",
        default: "1",
        description:
          "Decides the cut and the shuffle. Changing it, or the image, starts a new puzzle.",
      },
      {
        name: "guide",
        type: "boolean",
        default: "true",
        description:
          "Prints the picture faintly on the board. Turn it off for a harder puzzle.",
      },
      {
        name: "sound",
        type: "boolean",
        default: "false",
        control: "sound",
        description:
          "Plays a click when a piece fits and a knock when it does not. The sounds are made in code, so there are no audio files.",
      },
      {
        name: "defaultPlaced",
        type: "number[]",
        description:
          "Pieces that start in place, counted from 0 at the top left. Use the same seed to restore a saved game.",
      },
      {
        name: "onPlace",
        type: "(placed: number[], total: number) => void",
        description:
          "Called each time a piece clicks in, with the numbers of all the placed pieces. Save them to restore the game later.",
      },
      {
        name: "onComplete",
        type: "() => void",
        description:
          "Called once when the last piece clicks in.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes for the root, which is 400px wide by default.",
      },
    ],
    usage: `"use client"

import Jigsaw from "@/components/ui/jigsaw"

export function Demo() {
  return (
    <Jigsaw
      image="/photo.jpg"
      alt="A lighthouse at dusk"
      onComplete={() => console.log("solved")}
    />
  )
}`,
  },
  {
    name: "Mystery tiles",
    href: "/components/mysterytiles",
    category: "display",
    isNew: true,
    registry: "mystery-tiles",
    description:
      "A grid of glass question mark tiles that turn over to show a hidden prize.",
    source: `${REGISTRY_HOMEPAGE}/blob/main/components/ui/mystery-tiles.tsx`,
    preview: "/componentdemos/mysterytiles.mp4",
    dependencies: [
      {
        name: "motion",
        icon: createElement(MotionIcon, { className: "h-4 w-4" }),
      },
    ],
    interaction:
      "Move over the tiles and they tilt toward you while light slides along the glass, the question marks and the dots behind. Click one and it lifts, turns over and shows the prize, nudging its neighbors as a wave runs through the dots. Once your picks are used up the other marks dim.",
    props: [
      {
        name: "prizes",
        type: "MysteryPrize[]",
        required: true,
        description:
          "One tile each, with an id, a label and the content shown on the back. Pick real winners on your server, since the list is sent to the browser.",
      },
      {
        name: "columns",
        type: "number",
        default: "3",
        description:
          "Number of columns.",
      },
      {
        name: "picks",
        type: "number",
        default: "1",
        description:
          "How many tiles can be opened.",
      },
      {
        name: "color",
        type: "string",
        default: '"#ec1f2b"',
        options: ["#ec1f2b", "#f97316", "#16a34a", "#2563eb", "#9333ea"],
        control: "swatch",
        optionColors: {
          "#ec1f2b": "#ec1f2b",
          "#f97316": "#f97316",
          "#16a34a": "#16a34a",
          "#2563eb": "#2563eb",
          "#9333ea": "#9333ea",
        },
        description:
          "Any CSS color for the open tile, the glow and the cursor.",
      },
      {
        name: "hint",
        type: "string",
        default: '"Pick one"',
        description:
          "Text beside the cursor over a closed tile.",
      },
      {
        name: "cursor",
        type: "boolean",
        default: "true",
        description:
          "Shows the custom cursor for mouse users. Turn it off to keep the normal one.",
      },
      {
        name: "value",
        type: "string[]",
        description:
          "Controls which tiles are open, by id. Set it to an empty array to close them all.",
      },
      {
        name: "defaultValue",
        type: "string[]",
        default: "[]",
        description:
          "Tiles open at first when uncontrolled.",
      },
      {
        name: "onValueChange",
        type: "(value: string[]) => void",
        description:
          "Called with every open id when a tile is opened.",
      },
      {
        name: "onReveal",
        type: "(prize: MysteryPrize) => void",
        description:
          "Called with the prize that was just opened.",
      },
      {
        name: "className",
        type: "string",
        description:
          "Extra classes for the root, which is 460px wide by default.",
      },
    ],
    usage: `"use client"

import MysteryTiles from "@/components/ui/mystery-tiles"

const prizes = ["🏁", "🚀", "💎", "🎟️", "👑", "🍰", "💿", "⚡️", "☕️"].map(
  (emoji, i) => ({
    id: String(i),
    label: \`Prize \${i + 1}\`,
    content: <span className="text-5xl">{emoji}</span>,
  }),
)

export function Demo() {
  return <MysteryTiles prizes={prizes} onReveal={(prize) => console.log(prize.id)} />
}`,
  },
];

export const components = allComponents.filter((c) => isReleased(c.href));

// unreleased pages stay reachable by url in dev so they can still be worked on
const reachableComponents =
  process.env.NODE_ENV === "development" ? allComponents : components;

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

const PM_EXECUTORS: Record<PackageManager, string> = {
  npm: "npx",
  pnpm: "pnpm dlx",
  yarn: "yarn dlx",
  bun: "bunx --bun",
};

export const PACKAGE_MANAGERS = Object.keys(PM_EXECUTORS) as PackageManager[];

export function installCommand(
  item: Pick<ComponentItem, "registry" | "pro">,
  pm: PackageManager = "npm",
): string | null {
  if (!item.registry) return null;
  // @latest matters: npx otherwise picks a stale local shadcn, and github registries need 4.16+
  return `${PM_EXECUTORS[pm]} shadcn@latest add ${item.pro ? PRO_REGISTRY : REGISTRY_REPO}/${item.registry}`;
}

export type ComponentSection = {
  id: string;
  label: string;
  items: ComponentItem[];
};

// alternates pro and free so neither bunches up at one end
export function categoryItems(category: ComponentCategory): ComponentItem[] {
  const pro = proComponents.filter((c) => c.category === category);
  const free = components.filter((c) => c.category === category);
  return [
    ...free.flatMap((item, i) => (pro[i] ? [pro[i], item] : [item])),
    ...pro.slice(free.length),
  ];
}

// pinned to the front of New releases, in this order
const NEW_LEADS = [
  "/components/jigsaw",
  "/components/mysterytiles",
  "/components/scratchcard",
  "/components/waitlistenvelope",
];

// gallery sections: New repeats its members so they still appear under their own category
export const gallerySections: ComponentSection[] = [
  {
    id: "new",
    label: "New releases",
    items: [...components, ...proComponents]
      .filter((c) => c.isNew)
      .reverse()
      .sort(
        (a, b) =>
          Number(NEW_LEADS.includes(b.href)) -
            Number(NEW_LEADS.includes(a.href)) ||
          NEW_LEADS.indexOf(a.href) - NEW_LEADS.indexOf(b.href),
      ),
  },
  ...CATEGORY_ORDER.map((id) => ({
    id,
    label: CATEGORY_LABELS[id],
    items: categoryItems(id),
  })),
].filter((section) => section.items.length > 0);

export function activeComponent(pathname: string): ComponentItem | undefined {
  return [...reachableComponents, ...proComponents].find(
    (c) => c.href === pathname,
  );
}

export function registryComponent(name: string): ComponentItem | undefined {
  return components.find((c) => c.registry === name);
}

export function swatchProp(item?: ComponentItem): ComponentProp | undefined {
  return item?.props?.find((p) => p.control === "swatch" && p.optionColors);
}

export function cleanDefault(prop?: ComponentProp): string | undefined {
  return prop?.default?.replace(/^["']|["']$/g, "");
}
