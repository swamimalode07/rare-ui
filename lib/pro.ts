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
      "New releases while subscribed",
      "Full source code, yours to edit",
      "Unlimited personal and client projects",
      "Install with the shadcn CLI",
      "Works with AI tools through MCP",
      "Switch to Lifetime anytime",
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
    perks: [
      "Every new release, forever",
      "Full source code, yours to edit",
      "Unlimited personal and client projects",
      "Install with the shadcn CLI",
      "Works with AI tools through MCP",
      "Priority email support",
      "Pay once, no renewals",
    ],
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
> & { registry: string; packages?: string[] })[] =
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
        {
          name: "Code Diff",
          registry: "code-diff",
          category: "display",
          description:
            "A before and after view of a file that highlights every added and removed line.",
          interaction:
            "Switch between one column and side by side; on a phone it always shows one column. Changed words inside an edited line get a stronger tint. Unchanged stretches fold away behind a bar that shows how many lines it hides; press it to open them and again to fold them back. Long lines scroll sideways instead of wrapping. Copy grabs the new version.",
          props: [
            {
              name: "before",
              type: "string",
              required: true,
              description: "The old text.",
            },
            {
              name: "after",
              type: "string",
              required: true,
              description: "The new text. The copy button copies this.",
            },
            {
              name: "filename",
              type: "string",
              default: '"Untitled"',
              description:
                "Shown in the header and used to name the code region.",
            },
            {
              name: "language",
              type: '"ts" | "js" | "css" | "plain"',
              default: '"ts"',
              description: 'Picks the syntax colors. "plain" turns them off.',
            },
            {
              name: "view",
              type: '"unified" | "split"',
              description: "Controls the layout.",
            },
            {
              name: "defaultView",
              type: '"unified" | "split"',
              default: '"split"',
              description: "Layout at first when uncontrolled.",
            },
            {
              name: "onViewChange",
              type: "(view) => void",
              description: "Called when the layout toggle is pressed.",
            },
            {
              name: "context",
              type: "number",
              default: "3",
              description:
                "Unchanged lines kept around each change before the rest folds away.",
            },
            {
              name: "maxHeight",
              type: "number",
              description:
                "Caps the code area's height in pixels so it scrolls. Grows to fit when left out.",
            },
          ],
        },
        {
          name: "Presence Avatars",
          registry: "presence-avatars",
          category: "display",
          description:
            "A stack of who is viewing right now, plus their live cursors over your content.",
          interaction:
            "Each face has a ring in that person's color and a dot for active, idle or away. People who join slide in at the end, and the stack closes up when someone leaves. Hover or focus a face to see their name and what they're doing. Click a face to follow that person, and click again to stop. The +N chip opens everyone here, each with a Follow button. Teammates' cursors glide across your content with their name, which fades when they stop moving and comes back when they move. A cursor can show a chat bubble while its owner types.",
          props: [
            {
              name: "people",
              type: "{ id; name; avatar?; color?; status; location? }[]",
              required: true,
              description:
                'Everyone here, in order. status is "active", "idle" or "away"; location is a short line like "Viewing Pricing". Without an avatar a gradient face is drawn from the id.',
            },
            {
              name: "max",
              type: "number",
              default: "4",
              description:
                "Most faces shown in the stack. Past it, the last slot becomes a +N chip.",
            },
            {
              name: "following",
              type: "string | null",
              description:
                "Controls who is followed, by id. The followed face gets an orange ring; on PresenceCursors, that person's name stays showing.",
            },
            {
              name: "onFollow",
              type: "(id: string | null) => void",
              description:
                "Called when a face or Follow button is pressed. Gets null when following stops.",
            },
            {
              name: "cursors",
              type: "{ id; x; y; message? }[]",
              required: true,
              description:
                "PresenceCursors only. x and y go from 0 to 1 across the content; cursors outside that range fade out. message shows a chat bubble, and an empty string shows typing dots.",
            },
            {
              name: "self",
              type: "string",
              description:
                "PresenceCursors only. Your own id, so your cursor is never drawn.",
            },
            {
              name: "you",
              type: "PresencePerson",
              description:
                "PresenceCursors only. Turns your pointer into a named cursor while it is over the content.",
            },
            {
              name: "children",
              type: "ReactNode",
              description:
                "PresenceCursors only. The content the cursors move over.",
            },
          ],
        },
        {
          name: "Color Picker",
          registry: "color-picker",
          packages: ["@base-ui/react"],
          category: "inputs",
          description:
            "A color field that opens a panel for picking, typing and saving colors.",
          interaction:
            "Press the swatch to open the panel. Drag in the square to set saturation and brightness, or focus it and use the arrow keys, holding Shift for bigger steps. The sliders set hue and opacity. Switch between HEX, RGB, HSL and OKLCH and type exact values; Enter or leaving the field applies them, and a value that doesn't parse goes back. Paste any CSS color into the hex field. Drag a channel's letter to scrub it. Pick a color from the screen where the browser allows it, copy the value, or save it to the swatches; a focused saved swatch is removed with Delete. The line at the bottom shows how the color reads as text on white and on black.",
          props: [
            {
              name: "value",
              type: "string",
              description:
                "Controls the color. Takes any CSS color.",
            },
            {
              name: "defaultValue",
              type: "string",
              default: '"#FC4C01"',
              description: "Color at first when uncontrolled.",
            },
            {
              name: "onValueChange",
              type: "(value: string) => void",
              description:
                "Called on every change, with the color written in the current format.",
            },
            {
              name: "onValueCommit",
              type: "(value: string) => void",
              description:
                "Called once a change is final: a drag ends, a key is pressed, a value is typed or a swatch is picked.",
            },
            {
              name: "format",
              type: '"hex" | "rgb" | "hsl" | "oklch"',
              description: "Controls the format of the inputs and the value.",
            },
            {
              name: "defaultFormat",
              type: '"hex" | "rgb" | "hsl" | "oklch"',
              default: '"hex"',
              description: "Format at first when uncontrolled.",
            },
            {
              name: "onFormatChange",
              type: "(format) => void",
              description: "Called when the format tabs change.",
            },
            {
              name: "alpha",
              type: "boolean",
              default: "true",
              description:
                "Shows the opacity slider and input. Turn it off for solid colors only.",
            },
            {
              name: "swatches",
              type: "string[]",
              description:
                "Preset colors shown under the inputs. Eight Rare UI colors by default.",
            },
            {
              name: "saved",
              type: "string[]",
              description:
                "Controls the saved colors, newest first. Pass it with onSavedChange to keep them between visits.",
            },
            {
              name: "defaultSaved",
              type: "string[]",
              default: "[]",
              description: "Saved colors at first when uncontrolled.",
            },
            {
              name: "onSavedChange",
              type: "(saved: string[]) => void",
              description: "Called when a color is saved or removed. Keeps up to 8.",
            },
            {
              name: "label",
              type: "string",
              default: '"Color"',
              description: "Names the button and the panel for screen readers.",
            },
            {
              name: "name",
              type: "string",
              description: "Submits the value with a form under this name.",
            },
            {
              name: "side",
              type: '"top" | "bottom" | "left" | "right"',
              default: '"bottom"',
              description: "Where the panel opens. It flips when there isn't room.",
            },
            {
              name: "align",
              type: '"start" | "center" | "end"',
              default: '"start"',
              description: "How the panel lines up with the button.",
            },
            {
              name: "open",
              type: "boolean",
              description: "Controls whether the panel is open. Pair it with onOpenChange.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Turns the button off.",
            },
          ],
        },
        {
          name: "Comment Thread",
          registry: "comment-thread",
          category: "display",
          description:
            "A discussion thread with replies, mentions, reactions and a resolve state.",
          interaction:
            "Write in the box at the bottom and press Cmd or Ctrl and Enter, or the send button. Your comment shows up at once, faded until it is saved; if saving fails you can retry or discard it. Type @ to mention someone: pick with the arrow keys and Enter or Tab. Reply to start a thread under a comment, and press Escape to cancel. Long threads fold to show the newest reply and a count of the rest. Hover a comment to react, reply, edit or delete your own; delete asks again and gives up after 3 seconds. Hover a reaction to see who left it, and press it to add or remove yours. Resolve folds the whole thread to one line you can reopen.",
          props: [
            {
              name: "currentUser",
              type: "CommentPerson",
              required: true,
              description:
                "Who is writing. Their comments get edit and delete, and mentions of them are highlighted.",
            },
            {
              name: "people",
              type: "CommentPerson[]",
              default: "[]",
              description:
                "Everyone who can comment or be mentioned. Each has an id, a name and an optional avatar URL; without one they get a gradient face.",
            },
            {
              name: "comments",
              type: "ThreadComment[]",
              description:
                "Controls the comments. Replies point to their parent with parentId; mentions are written as <@id> in the body.",
            },
            {
              name: "defaultComments",
              type: "ThreadComment[]",
              default: "[]",
              description: "Comments at first when uncontrolled.",
            },
            {
              name: "onCommentsChange",
              type: "(comments: ThreadComment[]) => void",
              description:
                "Called with the full list after every send, edit, delete or reaction.",
            },
            {
              name: "onSend",
              type: "(comment: ThreadComment) => void | Promise<void | ThreadComment>",
              description:
                "Saves a new comment. Return a promise to show it as sending; a rejected promise marks it failed with a retry. Resolve with the saved comment to swap in its real id.",
            },
            {
              name: "onEdit",
              type: "(id: string, body: string) => void",
              description: "Called when you save an edit.",
            },
            {
              name: "onDelete",
              type: "(id: string) => void",
              description:
                "Called when you delete a comment. A comment with replies stays as a deleted placeholder.",
            },
            {
              name: "onReact",
              type: "(id: string, emoji: string, active: boolean) => void",
              description:
                "Called when you add or remove a reaction. active is true when it was added.",
            },
            {
              name: "resolved",
              type: "CommentResolution | null",
              description: "Controls whether the thread is resolved, by whom and when.",
            },
            {
              name: "defaultResolved",
              type: "CommentResolution | null",
              default: "null",
              description: "Resolved state at first when uncontrolled.",
            },
            {
              name: "onResolve",
              type: "(resolution: CommentResolution | null) => void",
              description: "Called on resolve, and with null on reopen.",
            },
            {
              name: "typing",
              type: "string[]",
              default: "[]",
              description: "Ids of people typing right now, shown under the last comment.",
            },
            {
              name: "title",
              type: "ReactNode",
              default: '"Comments"',
              description: "The heading beside the comment count.",
            },
            {
              name: "emojis",
              type: "string[]",
              default: '["👍", "❤️", "🎉", "👀", "🔥", "✅"]',
              description: "The reactions offered in the picker.",
            },
            {
              name: "placeholder",
              type: "string",
              default: '"Add a comment"',
              description: "Placeholder text for the comment box.",
            },
            {
              name: "maxHeight",
              type: "number",
              description:
                "Caps the comment list in px and scrolls it, with soft fades at the edges. Grows freely when unset.",
            },
          ],
        },
        {
          name: "File Tree",
          registry: "file-tree",
          category: "navigation",
          description:
            "A file explorer of folders and files you can open, search, rename and rearrange.",
          interaction:
            "Press a folder to open or close it; the guide line of the branch under your pointer darkens. Arrow keys move through the tree, Right opens a folder or steps into it, Left closes it or jumps to its parent, Home and End go to the ends, and typing a name jumps to it. Enter or a click selects. Press F2 or double click to rename, Enter to save and Escape to cancel. Drag a file onto a folder to move it; a closed folder opens if you hold it there, and on touch you press and hold first. From the keyboard, cut with Cmd or Ctrl+X and paste into a folder with Cmd or Ctrl+V. Search keeps the folders around each match open and marks the matching letters. Changed files show their added and removed lines.",
          props: [
            {
              name: "data",
              type: "FileTreeNode[]",
              description:
                "Controls the tree. A node is { id, name, children?, status?, additions?, deletions? }; one with children is a folder. Status is added, modified or deleted.",
            },
            {
              name: "defaultData",
              type: "FileTreeNode[]",
              default: "[]",
              description: "The tree at first when uncontrolled.",
            },
            {
              name: "onDataChange",
              type: "(data: FileTreeNode[]) => void",
              description: "Called with the new tree after a move or rename.",
            },
            {
              name: "expanded",
              type: "string[]",
              description: "Controls the ids of the open folders.",
            },
            {
              name: "defaultExpanded",
              type: "string[]",
              default: "[]",
              description: "Open folders at first when uncontrolled.",
            },
            {
              name: "onExpandedChange",
              type: "(ids: string[]) => void",
              description: "Called when a folder opens or closes.",
            },
            {
              name: "selected",
              type: "string | null",
              description: "Controls the id of the selected item.",
            },
            {
              name: "defaultSelected",
              type: "string | null",
              default: "null",
              description: "Selected item at first when uncontrolled.",
            },
            {
              name: "onSelect",
              type: "(id: string, node: FileTreeNode) => void",
              description: "Called when a file or folder is selected.",
            },
            {
              name: "onMove",
              type: "(id: string, parentId: string | null, index: number) => void",
              description:
                "Called after an item moves. parentId is null for the top level; the item lands folders first, in name order.",
            },
            {
              name: "onRename",
              type: "(id: string, name: string) => void",
              description:
                "Called after a rename. Empty names, slashes and names already used in the folder are turned away.",
            },
            {
              name: "searchable",
              type: "boolean",
              default: "true",
              description: "Shows the search box. Without it the label is shown.",
            },
            {
              name: "searchPlaceholder",
              type: "string",
              default: '"Search files"',
              description: "Placeholder and label of the search box.",
            },
            {
              name: "emptyText",
              type: "string",
              default: '"No files yet"',
              description: "Shown when the tree is empty.",
            },
            {
              name: "label",
              type: "string",
              default: '"Files"',
              description: "Accessible name of the tree.",
            },
          ],
        },
        {
          name: "Reactions",
          registry: "reactions",
          packages: ["@base-ui/react", "motion"],
          category: "feedback",
          description:
            "A row of emoji reactions people can add, toggle and see who reacted.",
        },
        {
          name: "Selection Menu",
          registry: "selection-menu",
          category: "navigation",
          description:
            "A floating action pill that appears over selected text.",
        },
        {
          name: "Number Scrubber",
          registry: "number-scrubber",
          packages: [],
          category: "inputs",
          description:
            "A numeric field you change by dragging across it.",
        },
        {
          name: "Status Badge",
          registry: "status-badge",
          category: "display",
          description:
            "Status badges with live progress glyphs, labeled or icon only.",
        },
        {
          name: "Repeat Picker",
          registry: "repeat-picker",
          category: "inputs",
          description:
            "A frequency picker for setting how often something repeats.",
        },
        {
          name: "Filter Chips",
          registry: "filter-chips",
          packages: ["@base-ui/react", "motion"],
          category: "inputs",
          description:
            "A row of toggle chips for filtering a list, with a live results count.",
        },
        {
          name: "Index FAQ",
          registry: "index-faq",
          packages: [],
          category: "display",
          description:
            "A numbered FAQ set in big display type, with one answer open at a time.",
          interaction:
            "Closed questions sit dim, cropped at the line below them. Point at one and after a short pause it opens: the headline comes fully into view, turns bright and its answer fades in below. The last one you pointed at stays open. Click, tap or press Enter to open a question, and use the arrow keys, Home and End to move between them.",
          props: [
            {
              name: "items",
              type: "{ question: ReactNode; answer: ReactNode }[]",
              description:
                "The questions and answers. Short questions suit the big type; a closed row shows only the first line.",
            },
            {
              name: "value",
              type: "number | null",
              description:
                "The index of the open question, for controlled use. null closes them all.",
            },
            {
              name: "defaultValue",
              type: "number | null",
              default: "0",
              description: "The question open at first when uncontrolled.",
            },
            {
              name: "onValueChange",
              type: "(value: number | null) => void",
              description:
                "Called with the new index when a question opens or closes.",
            },
            {
              name: "trigger",
              type: '"hover" | "click"',
              default: '"hover"',
              description:
                "Whether pointing at a question opens it after a short pause, or only a click does. Touch and keyboard always work.",
            },
            {
              name: "numbered",
              type: "boolean",
              default: "true",
              description:
                "Shows each question's number at its top left. The open one turns orange.",
            },
            {
              name: "casing",
              type: '"upper" | "sentence"',
              default: '"upper"',
              description: "Sets the questions in capitals or as written.",
            },
            {
              name: "size",
              type: '"sm" | "md" | "lg"',
              default: '"md"',
              description:
                "The size of the display type. It also scales with the width of its container.",
            },
          ],
        },
        {
          name: "Pop Out",
          registry: "pop-out",
          category: "display",
          description:
            "A wrapper that lifts any element off the page as a 3D block on hover or focus.",
          interaction:
            "Hover a chip or tile and a raised copy lifts up and to the right, with edges joining it back to its spot. The spot it left stays tinted. Move away and it settles back, even mid-lift. Tabbing to it pops it too, and on touch it pops while pressed. In a group, only one item is raised at a time.",
          props: [
            {
              name: "children",
              type: "ReactNode",
              description:
                "What gets lifted. The raised copy is for looks only, so clicks on it go to the real element underneath.",
            },
            {
              name: "className",
              type: "string",
              description:
                "Styles the resting surface: background, padding, radius. The raised copy and its edges use the same radius.",
            },
            {
              name: "color",
              type: "string",
              default: '"#FC4C01"',
              control: "swatch",
              options: ["#FC4C01", "#3B82F6", "#8B5CF6", "#10B981", "#F43F5E"],
              optionColors: {
                "#FC4C01": "#FC4C01",
                "#3B82F6": "#3B82F6",
                "#8B5CF6": "#8B5CF6",
                "#10B981": "#10B981",
                "#F43F5E": "#F43F5E",
              },
              description:
                "The outline, edges and tint of the spot left behind.",
            },
            {
              name: "depth",
              type: "number",
              default: "40",
              description: "How far the copy lifts, in pixels.",
            },
            {
              name: "angle",
              type: "number",
              default: "45",
              description:
                "The direction it lifts, in degrees. 45 is up and to the right, 135 is up and to the left.",
            },
            {
              name: "trigger",
              type: '"hover" | "focus" | "manual"',
              default: '"hover"',
              description:
                'What pops it. "hover" covers the pointer, a touch press and keyboard focus. "focus" pops on any focus inside. "manual" only follows popped.',
            },
            {
              name: "popped",
              type: "boolean",
              description:
                "Controls whether it is raised. When set, it wins over the trigger and the group.",
            },
            {
              name: "onPoppedChange",
              type: "(popped: boolean) => void",
              description:
                "Called when it wants to pop or settle. In a group, called when it actually does.",
            },
            {
              name: "value",
              type: "string",
              description:
                "Names the item inside a PopOutGroup. Falls back to an automatic id.",
            },
            {
              name: "PopOutGroup value",
              type: "string | null",
              description:
                "The item that stays raised when nothing is hovered or focused.",
            },
            {
              name: "PopOutGroup onActiveChange",
              type: "(active: string | null) => void",
              description: "Called with the raised item's value when it changes.",
            },
          ],
        },
        {
          name: "Height Ruler",
          registry: "height-ruler",
          category: "inputs",
          description:
            "A tick ruler for picking a height, in feet and inches or centimeters.",
          interaction:
            "Drag or scroll the ruler under the orange marker, or flick it and let it glide. It always settles on a mark, and tapping a mark jumps to it. The big number rolls digit by digit as it moves. Arrow keys step one mark, Shift steps ten, and Home and End jump to the ends. Pull past an end and the ruler stretches while the end mark and number turn red. Switching units keeps the same height.",
          props: [
            {
              name: "value",
              type: "number",
              description:
                "The height in centimeters, for a controlled ruler. It stays in centimeters whichever unit is shown.",
            },
            {
              name: "defaultValue",
              type: "number",
              default: "168",
              description: "The starting height in centimeters when uncontrolled.",
            },
            {
              name: "onChange",
              type: "(value: number) => void",
              description:
                "Called with the new height in centimeters each time the ruler lands on a new mark.",
            },
            {
              name: "min",
              type: "number",
              default: "90",
              description: "The shortest height in centimeters.",
            },
            {
              name: "max",
              type: "number",
              default: "240",
              description: "The tallest height in centimeters.",
            },
            {
              name: "step",
              type: "number",
              default: "1",
              description:
                "The gap between marks in the shown unit: inches or centimeters.",
            },
            {
              name: "unit",
              type: '"ft-in" | "cm"',
              description: "The shown unit, for a controlled toggle.",
            },
            {
              name: "defaultUnit",
              type: '"ft-in" | "cm"',
              default: '"ft-in"',
              description: "The unit shown first when uncontrolled.",
            },
            {
              name: "onUnitChange",
              type: '(unit: "ft-in" | "cm") => void',
              description: "Called when the unit toggle is switched.",
            },
            {
              name: "unitToggle",
              type: "boolean",
              default: "true",
              description:
                "Shows the ft/in and cm toggle. Turn it off to lock the ruler to one unit.",
            },
            {
              name: "label",
              type: "ReactNode",
              default: '"Height"',
              description: "The title above the number, also used to name the slider.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Dims the ruler and ignores input.",
            },
            {
              name: "name",
              type: "string",
              description:
                "Adds a hidden input with the height in centimeters, for forms.",
            },
          ],
        },
        {
          name: "Weight Dial",
          registry: "weight-dial",
          category: "inputs",
          description: "A curved dial for picking a weight, in pounds or kilograms.",
          interaction:
            "Drag or scroll to turn the dial under the orange marker, or flick it and let it spin down. It always settles on a mark, and tapping a mark turns to it. The big number rolls digit by digit as it turns. Arrow keys step one mark, Shift steps ten, and Home and End jump to the ends. Turn past an end and the dial stretches while the end mark and number turn red. Switching units keeps the same weight.",
          props: [
            {
              name: "value",
              type: "number",
              description:
                "The weight in kilograms, for a controlled dial. It stays in kilograms whichever unit is shown.",
            },
            {
              name: "defaultValue",
              type: "number",
              default: "68",
              description: "The starting weight in kilograms when uncontrolled.",
            },
            {
              name: "onChange",
              type: "(value: number) => void",
              description:
                "Called with the new weight in kilograms each time the dial lands on a new mark.",
            },
            {
              name: "min",
              type: "number",
              default: "20",
              description: "The lightest weight in kilograms.",
            },
            {
              name: "max",
              type: "number",
              default: "250",
              description: "The heaviest weight in kilograms.",
            },
            {
              name: "step",
              type: "number",
              default: "1",
              description:
                "The gap between marks in the shown unit: pounds or kilograms.",
            },
            {
              name: "unit",
              type: '"lbs" | "kg"',
              description: "The shown unit, for a controlled toggle.",
            },
            {
              name: "defaultUnit",
              type: '"lbs" | "kg"',
              default: '"lbs"',
              description: "The unit shown first when uncontrolled.",
            },
            {
              name: "onUnitChange",
              type: '(unit: "lbs" | "kg") => void',
              description: "Called when the unit toggle is switched.",
            },
            {
              name: "unitToggle",
              type: "boolean",
              default: "true",
              description:
                "Shows the lbs and kg toggle. Turn it off to lock the dial to one unit.",
            },
            {
              name: "label",
              type: "ReactNode",
              default: '"Weight"',
              description: "The title above the number, also used to name the slider.",
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: "Dims the dial and ignores input.",
            },
            {
              name: "name",
              type: "string",
              description:
                "Adds a hidden input with the weight in kilograms, for forms.",
            },
          ],
        },
        {
          name: "Globe",
          registry: "globe",
          packages: ["d3-geo", "topojson-client", "world-atlas"],
          category: "display",
          description:
            "A globe of countries laid out like puzzle pieces, with pins you can place.",
          interaction:
            "Hover a country and it lifts off the globe like a puzzle piece, with its name and continent beside it. Click one and the globe turns to face it. Drag to spin it and let go to keep it rolling. It turns slowly on its own when left alone, and arrow keys turn it when focused. Pins on the far side fade out.",
          props: [
            {
              name: "highlight",
              type: '"country" | "continent"',
              default: '"country"',
              options: ["country", "continent"],
              description:
                "What lifts under the pointer: the one country, or its whole continent.",
            },
            {
              name: "color",
              type: "string",
              default: '"#FC4C01"',
              control: "swatch",
              options: ["#FC4C01", "#3B82F6", "#10B981", "#8B5CF6", "#F43F5E"],
              optionColors: {
                "#FC4C01": "#FC4C01",
                "#3B82F6": "#3B82F6",
                "#10B981": "#10B981",
                "#8B5CF6": "#8B5CF6",
                "#F43F5E": "#F43F5E",
              },
              description:
                "The color of a lifted piece, also used by pins that don't set their own.",
            },
            {
              name: "autoRotate",
              type: "boolean",
              default: "true",
              description:
                "Turns the globe slowly when idle. It stops under the pointer and when reduced motion is on.",
            },
            {
              name: "defaultCenter",
              type: "[lng: number, lat: number]",
              default: "[10, 22]",
              description: "The point facing you when the globe first draws.",
            },
            {
              name: "onCountryClick",
              type: "(country: GlobeCountry) => void",
              description:
                "Called with the clicked country's name, continent and ISO numeric id.",
            },
            {
              name: "onCountryHover",
              type: "(country: GlobeCountry | null) => void",
              description:
                "Called when the pointer moves onto a country, and with null when it leaves.",
            },
            {
              name: "children",
              type: "ReactNode",
              description: "GlobePin elements to place on the globe.",
            },
            {
              name: "GlobePin lat, lng",
              type: "number",
              description:
                "Where the pin's tip sits, in degrees.",
            },
            {
              name: "GlobePin label",
              type: "ReactNode",
              description:
                "A small tag above the pin, shown on hover or keyboard focus.",
            },
            {
              name: "GlobePin showLabel",
              type: "boolean",
              default: "false",
              description: "Keeps the label visible all the time.",
            },
            {
              name: "GlobePin color",
              type: "string",
              description: "The pin color. Defaults to the globe's color.",
            },
            {
              name: "GlobePin size",
              type: "number",
              default: "26",
              description: "The pin's height in pixels.",
            },
            {
              name: "GlobePin children",
              type: "ReactNode",
              description:
                "Replaces the pin and label with your own content, centered on the point.",
            },
          ],
        },
      ];

export const proComponents: ComponentItem[] = PRO_ITEMS.map(
  ({ packages = ["motion"], ...item }) => ({
    ...item,
    href: `/components/pro/${item.registry}`,
    preview: `/componentdemos/pro-${item.registry}.mp4`,
    dependencies: packages.map((name) => ({ name })),
    pro: true,
  }),
);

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
