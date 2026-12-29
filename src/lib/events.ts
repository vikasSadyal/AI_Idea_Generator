// What the site counts. Only names from this list are saved. Never send an idea's words, a name or an email in "detail".
export const EVENTS = {
  view: "Opened a page", check_start: "Started a check", check_done: "Finished a check", report: "Opened the report", step: "Opened a step",
  pdf: "Saved a PDF", copy: "Copied a text", seller: "Took out or put back a seller", edit: "Edited an idea", example: "Used an example idea", attach: "Attached a document",
  improve: "Pressed Improve with AI", ai: "Asked AI to write", logo: "Downloaded a logo", unlock: "Saw the page that opens a result", pay: "Paid or opened the payment window", message: "Sent us a message", extension: "Has the Chrome extension", error: "Something broke",
} as const;
export type EventName = keyof typeof EVENTS;
export type SiteEvent = { at: string; visit: string; name: EventName; path: string; detail: string; device: "Phone" | "Computer"; from: string };
