import type { Metadata } from "next";
import type { ComponentItem } from "@/lib/components";
import { PRO_CHECKOUT } from "@/lib/flags";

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
    checkoutUrl:
      process.env.NEXT_PUBLIC_PRO_MONTHLY_CHECKOUT || PRO_CHECKOUT.monthly,
    perks: [
      "Every pro component",
      "New ones while subscribed",
      "Cancel anytime",
    ],
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: 259,
    period: "once",
    checkoutUrl:
      process.env.NEXT_PUBLIC_PRO_LIFETIME_CHECKOUT || PRO_CHECKOUT.lifetime,
    perks: ["Every pro component", "Every new one we add", "No renewals"],
  },
];

// set in next.config.ts from PRO_LIVE in lib/flags.ts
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
  "name" | "category" | "description" | "interaction" | "props" | "isNew"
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
        {
          name: "Date Range Picker",
          registry: "date-range-picker",
          category: "inputs",
          isNew: true,
          description:
            "A calendar for picking a range of dates, with a year view to jump between months.",
          interaction:
            "Drag across the days, or click the first and then the last, and the bar stretches to follow. Take hold of either end to change just that one. The arrows roll the weeks up or down to another month, and the range rolls with them. Press the month name and the days shrink into their place in the year, then pick any month to zoom into it. Press the start or end date below to roll back to it. On a keyboard, move with the arrow keys, change month with Page Up and Page Down, press Enter to pick a day, and press Escape to drop a half-picked range.",
          props: [
            {
              name: "value",
              type: "{ from: string; to: string } | null",
              description:
                "Controls the range, with dates written as YYYY-MM-DD.",
            },
            {
              name: "defaultValue",
              type: "{ from: string; to: string } | null",
              description: "Range shown at first when uncontrolled.",
            },
            {
              name: "onValueChange",
              type: "(range: { from: string; to: string }) => void",
              description:
                "Called once a range is finished, not while it is being dragged.",
            },
            {
              name: "min",
              type: "string",
              description: "Earliest day that can be picked.",
            },
            {
              name: "max",
              type: "string",
              description: "Latest day that can be picked.",
            },
            {
              name: "presets",
              type: "{ label: string; range: (today: string) => { from: string; to: string } }[]",
              description:
                "Quick picks under the calendar. Defaults to the next 7 days, the next 30 days and this month. Keep labels short, since they share one row. Pass an empty array to hide them.",
            },
            {
              name: "weekStartsOn",
              type: "0 | 1",
              default: "1",
              description: "First day of the week: 0 for Sunday, 1 for Monday.",
            },
            {
              name: "locale",
              type: "string",
              default: '"en-US"',
              description: "Language of the month, day names and numbers.",
            },
            {
              name: "color",
              type: "string",
              default: '"#d84000"',
              description:
                "Any CSS color for the ends of the range, with the days between in a soft tint of it.",
            },
            {
              name: "className",
              type: "string",
              description:
                "Extra classes for the root, which is 340px wide by default.",
            },
          ],
        },
        {
          name: "Dial Menu",
          registry: "dial-menu",
          category: "navigation",
          isNew: true,
          description:
            "A round menu of sections, where each slice opens into its own items.",
          interaction:
            "Press the middle to open or close the menu. Point at a slice and the highlight slides over to it. Pick a section and it fans out into its items while the middle turns into a Back button. You can also press the middle, drag out to a slice and let go. On a keyboard, move with the arrow keys or type a name, press Enter to pick, and press Escape to go back.",
          props: [
            {
              name: "sections",
              type: "DialSection[]",
              required: true,
              description:
                "The slices, each with an id, label, icon and items. Add a color to a section to set its own, and an icon to any item. Two to eight of each read best.",
            },
            {
              name: "defaultOpen",
              type: "boolean",
              default: "false",
              description: "Shows the menu open at first.",
            },
            {
              name: "colors",
              type: "string[]",
              default: "seven built-in colors",
              description:
                "Colors for the sections, used in order. Items get lighter shades of their section's color, and text turns black or white to stay readable.",
            },
            {
              name: "onSelect",
              type: "(item: DialItem, section: DialSection) => void",
              description:
                "Called when an item is picked. The menu then closes.",
            },
            {
              name: "className",
              type: "string",
              description:
                "Extra classes for the root, which is 380px wide by default and shrinks to fit.",
            },
          ],
        },
        {
          name: "Command Palette",
          registry: "command-palette",
          category: "navigation",
          isNew: true,
          description:
            "A search box that opens with ⌘K to find pages, actions and settings.",
          interaction:
            "Press ⌘K, or Ctrl K, or click the search box. Type to filter, and the results stay grouped under their headings. Move with the arrow keys or the pointer and the highlight slides along. Press Enter to run one, or Escape to clear the search and then close. What you ran last shows under Recent.",
          props: [
            {
              name: "groups",
              type: "{ heading: string; items: CommandItem[] }[]",
              required: true,
              description:
                "The results, in order. Each item has an id and a label, plus an optional hint, icon, shortcut, keywords and onSelect.",
            },
            {
              name: "open",
              type: "boolean",
              description: "Controls whether the palette is open.",
            },
            {
              name: "defaultOpen",
              type: "boolean",
              default: "false",
              description: "Opens the palette at first when uncontrolled.",
            },
            {
              name: "onOpenChange",
              type: "(open: boolean) => void",
              description: "Called when the palette opens or closes.",
            },
            {
              name: "onSelect",
              type: "(item: CommandItem) => void",
              description:
                "Called when an item runs, after its own onSelect. The palette then closes.",
            },
            {
              name: "recent",
              type: "string[]",
              description:
                "Controls the ids shown under Recent, newest first. Pass it with onRecentChange to keep them between visits.",
            },
            {
              name: "defaultRecent",
              type: "string[]",
              default: "[]",
              description: "Recent ids at first when uncontrolled.",
            },
            {
              name: "onRecentChange",
              type: "(ids: string[]) => void",
              description: "Called with the new list after an item runs.",
            },
            {
              name: "maxRecent",
              type: "number",
              default: "3",
              description: "How many recent items to keep. 0 hides the group.",
            },
            {
              name: "hotkey",
              type: "string | false",
              default: '"k"',
              description:
                "The letter that opens it with ⌘ or Ctrl. Pass false to turn the shortcut off.",
            },
            {
              name: "hideTrigger",
              type: "boolean",
              default: "false",
              description:
                "Hides the built-in search box, for when you open it from your own button.",
            },
            {
              name: "triggerLabel",
              type: "string",
              default: '"Search"',
              description: "Text in the search box and the dialog's label.",
            },
            {
              name: "placeholder",
              type: "string",
              default: '"Search for pages, actions and settings"',
              description: "Placeholder in the search field.",
            },
            {
              name: "emptyText",
              type: "string",
              default: '"No results"',
              description: "Heading shown when nothing matches.",
            },
          ],
        },
        {
          name: "Kanban Board",
          registry: "kanban-board",
          category: "display",
          isNew: true,
          description:
            "Columns of cards you drag to reorder or move between stages.",
          interaction:
            "Drag a card up or down to reorder it, or across to another column, and the other cards slide aside to make room while the column under it shades in. Let go and it settles into place, and the column counts update. On touch screens, press and hold a card to pick it up, and drag near the edge to scroll. On a keyboard, focus a card, press Space to pick it up, move it with the arrow keys, then press Space to drop or Escape to cancel. Add card opens a dialog where you set the title, description, status, priority, assignee, tag and due date, then press Cmd+Enter or Ctrl+Enter to create it.",
          props: [
            {
              name: "value",
              type: "KanbanColumn[]",
              description:
                "Controls the columns, each with an id, title and cards. A card has an id and title, plus an optional description, tag, assignee, due date and priority (urgent, high, medium or low).",
            },
            {
              name: "defaultValue",
              type: "KanbanColumn[]",
              description: "Columns shown at first when uncontrolled.",
            },
            {
              name: "onValueChange",
              type: "(columns: KanbanColumn[]) => void",
              description:
                "Called with the new columns after a move or a new card.",
            },
            {
              name: "onMove",
              type: "(cardId: string, to: KanbanPosition, from: KanbanPosition) => void",
              description:
                "Called once a card is dropped somewhere new, with the column id and index it left and landed on.",
            },
            {
              name: "onAdd",
              type: "(columnId: string, card: KanbanCard) => void",
              description: "Called when a card is created from the dialog.",
            },
            {
              name: "assignees",
              type: "string[]",
              description:
                "People offered in the dialog's assignee menu, merged with those already on cards. New names can be typed in.",
            },
            {
              name: "tags",
              type: "string[]",
              description:
                "Tags offered in the dialog's tag menu, merged with those already on cards. New tags can be typed in.",
            },
            {
              name: "emptyText",
              type: "string",
              default: '"No cards yet"',
              description: "Shown in a column with no cards.",
            },
            {
              name: "className",
              type: "string",
              description:
                "Extra classes for the root. Columns are 272px wide and the board scrolls sideways when they don't fit.",
            },
          ],
        },
        {
          name: "Data Table",
          registry: "data-table",
          category: "display",
          isNew: true,
          description:
            "A table of rows you can sort, search, filter, select and page through.",
          interaction:
            "Press a column heading to sort up, then down, then back to the original order. Type in the search box or pick a value from a filter, and the rows narrow down without the table changing height. Tick rows to select them, or shift-click to select a run of them; the heading box selects the whole page and shows a dash when only some are ticked. Once anything is selected, the toolbar turns into a bar with the count and your actions. Page through with the arrows or change how many rows show at once.",
          props: [
            {
              name: "data",
              type: "T[]",
              required: true,
              description: "The rows.",
            },
            {
              name: "columns",
              type: "DataTableColumn<T>[]",
              required: true,
              description:
                "Each column has a key and header. Add value to read or sort by something other than row[key], cell to render it, numeric to right-align it in tabular figures, and filter to give it a dropdown. Set sortable or searchable to false to leave a column out of those.",
            },
            {
              name: "getRowId",
              type: "(row: T) => string",
              default: "row.id",
              description: "A unique id for each row, used for selection.",
            },
            {
              name: "selected",
              type: "string[]",
              description: "Controls the ids of the selected rows.",
            },
            {
              name: "defaultSelected",
              type: "string[]",
              default: "[]",
              description: "Selected ids at first when uncontrolled.",
            },
            {
              name: "onSelectedChange",
              type: "(ids: string[]) => void",
              description: "Called whenever the selection changes.",
            },
            {
              name: "sort",
              type: '{ key: string; direction: "asc" | "desc" } | null',
              description: "Controls the sorted column.",
            },
            {
              name: "defaultSort",
              type: '{ key: string; direction: "asc" | "desc" } | null',
              default: "null",
              description: "Sort at first when uncontrolled.",
            },
            {
              name: "onSortChange",
              type: "(sort) => void",
              description: "Called when a heading is pressed.",
            },
            {
              name: "actions",
              type: "{ label: string; onAction: (rows: T[]) => void; destructive?: boolean }[]",
              description:
                "Buttons in the bar that shows while rows are selected. A destructive action is drawn in red.",
            },
            {
              name: "pageSize",
              type: "number",
              default: "10",
              description: "Rows per page at first.",
            },
            {
              name: "pageSizes",
              type: "number[]",
              default: "[10, 20, 50]",
              description: "Choices in the rows per page menu.",
            },
            {
              name: "searchPlaceholder",
              type: "string",
              default: '"Search"',
              description: "Placeholder and label of the search box.",
            },
            {
              name: "emptyText",
              type: "string",
              default: '"No rows yet"',
              description: "Shown when there are no rows at all.",
            },
            {
              name: "label",
              type: "string",
              default: '"Table"',
              description: "Accessible name of the table.",
            },
          ],
        },
        {
          name: "File Upload",
          registry: "file-upload",
          category: "inputs",
          isNew: true,
          description:
            "A drop zone for files with a list that shows each upload's progress.",
          interaction:
            "Drag files over the zone and it lights up; let go to add them. You can also click it, or focus it and press Enter, to browse. Each file gets a row with a thumbnail or its type, a progress bar and its percentage. A file that fails shows why, with a Retry button. Files of the wrong type, too large or past the limit are turned away with a note that says which and why. Remove any file, even mid-upload. When every file is done, the count turns into a check.",
          props: [
            {
              name: "upload",
              type: "(file: File, onProgress: (progress: number) => void, signal: AbortSignal) => Promise<void>",
              description:
                "Sends one file. Report progress from 0 to 1, resolve when done, and reject with an Error to show its message. The signal aborts when the file is removed. Leave it out to fake the upload while you build.",
            },
            {
              name: "accept",
              type: "string[]",
              description:
                'File types to allow, like "image/*", "application/pdf" or ".csv". Allows anything when empty.',
            },
            {
              name: "maxSize",
              type: "number",
              description: "Largest file allowed, in bytes.",
            },
            {
              name: "maxFiles",
              type: "number",
              description: "How many files the list can hold.",
            },
            {
              name: "multiple",
              type: "boolean",
              default: "true",
              description: "Takes several files at once. Set false for one.",
            },
            {
              name: "onUpload",
              type: "(file: File) => void",
              description: "Called when a file finishes uploading.",
            },
            {
              name: "onRemove",
              type: "(file: File) => void",
              description: "Called when a file is removed from the list.",
            },
            {
              name: "onChange",
              type: "(items: UploadItem[]) => void",
              description:
                "Called with every file, its status and progress whenever the list changes.",
            },
            {
              name: "hint",
              type: "string",
              description:
                "Replaces the line under the title, which lists the limits by default.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Turns the drop zone off.",
            },
          ],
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
  | { error: string; rejected: boolean; signedOut?: boolean };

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
      const body: { reason?: string } | null = await res.json().catch(() => null);
      return {
        error:
          SOURCE_ERRORS[res.status] ?? "Couldn't load the code. Try again.",
        rejected: res.status === 401 || res.status === 403,
        signedOut: body?.reason === "signed_out",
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
