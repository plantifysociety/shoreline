import { defineConfig, type Collection, type TinaField } from "tinacms";

// The Shoreline page shown on plantify.org. One group per section, in page order.

const altRule = (v?: string) => (v && v.trim().length < 8 ? "Write at least 8 characters." : undefined);

const text = (name: string, label: string, description?: string): TinaField => ({ type: "string", name, label, description });
const long = (name: string, label: string, description?: string): TinaField => ({ type: "string", name, label, description, ui: { component: "textarea" } });
const photo = (label = "Photo", alt = true): TinaField[] => [
  { type: "image", name: "photo", label },
  ...(alt ? [{ type: "string", name: "photoAlt", label: `${label}: description for screen readers`, ui: { validate: altRule } } as TinaField] : []),
];
const link = (label = "Button"): TinaField[] => [text("linkLabel", `${label}: words`), text("link", `${label}: link`)];
const heading: TinaField[] = [text("eyebrow", "Small label"), long("heading", "Heading", "A new line here is a new line on the page.")];
const PARAGRAPHS = "Leave an empty line between paragraphs.";
const group = (name: string, label: string, fields: TinaField[]): TinaField => ({ type: "object", name, label, fields });
const list = (name: string, label: string, fields: TinaField[]): TinaField => ({
  type: "object",
  name,
  label,
  list: true,
  ui: { itemProps: (i: { title?: string }) => ({ label: i?.title }) },
  fields,
});

const page: Collection = {
  name: "page",
  label: "Hayward Shoreline page",
  path: "content",
  format: "json",
  ui: { router: () => "/", allowedActions: { create: false, delete: false } },
  fields: [
    group("banner", "Yellow bar", [text("heading", "Bold words"), text("text", "Text"), ...link("Link")]),
    group("hero", "Top of page", [...heading, long("text", "Text"), ...photo()]),
    group("tides", "King tides", [
      text("eyebrow", "Small label"),
      long("dates", "Dates", "One date range per line."),
      long("note", "Text"),
      ...photo(),
      text("playLabel", "Words on the play button"),
      text("caption", "Photo caption"),
      text("levelsHeading", "Water levels: heading"),
      list("levels", "Water levels, highest first", [text("shown", "Feet, as shown"), text("title", "Name"), long("text", "Text")]),
      long("source", "Source"),
    ]),
    group("storm", "Storm safety", [...heading, long("text", "Text", PARAGRAPHS), ...photo("Photo", false), ...link()]),
    group("stories", "Short stories", [
      ...heading,
      long("text", "Text"),
      list("items", "Stories", [
        text("title", "Title"),
        long("text", "Text"),
        text("note", "Small note", "Video length, or Video coming soon."),
        ...photo(),
        text("video", "Video file", "Only the first story can play a video. Ask Oliver to add video files."),
      ]),
    ]),
    group("past", "Past walks and workshops", [
      ...heading,
      list("items", "Cards with photos", [
        text("date", "Date"),
        text("title", "Title"),
        long("text", "Text"),
        ...photo(),
        text("photoFocus", "Photo focus point", "Optional, e.g. center 28%. Keeps faces in the crop."),
      ]),
      list("earlier", "Rows without photos", [text("date", "Date"), text("title", "Title"), long("text", "Text")]),
    ]),
    group("guide", "Field guide", [
      ...heading,
      long("text", "Text", PARAGRAPHS),
      ...photo(),
      ...link("Download button"),
      list("pages", "Guide pages", [text("title", "Label"), ...photo("Image")]),
    ]),
    group("levee", "Horizontal levee", [...heading, long("text", "Text", PARAGRAPHS), ...link("Link"), ...photo(), text("caption", "Photo caption")]),
    group("role", "Plantify's role and map", [
      ...heading,
      long("text", "Text", PARAGRAPHS),
      { type: "string", name: "points", label: "List", list: true },
      ...photo("Map"),
      text("mapHeading", "Map: heading"),
      text("caption", "Map: caption"),
      ...link("Map link"),
    ]),
    group("partners", "Partners", [
      ...heading,
      long("text", "Text"),
      list("items", "Partners", [text("title", "Name"), text("text", "Role"), ...photo("Logo", false), text("link", "Website")]),
    ]),
    group("closing", "Stay connected", [text("heading", "Heading"), text("text", "Text"), ...link()]),
  ],
};

export default defineConfig({
  branch: "main",
  // The Client ID on the Tina Cloud project's Overview tab. It is public. .github/workflows/publish.yml passes it in.
  clientId: process.env.TINA_CLIENT_ID || null,
  // Tina asks for a token here, but the page is built from the files in this repository and never uses one.
  token: "not-used",
  build: { outputFolder: "admin", publicFolder: "./", basePath: "shoreline" },
  media: {
    tina: { mediaRoot: "assets", publicFolder: "./" },
    accept: ["webp", "jpg", "jpeg", "png", "avif"],
  },
  schema: { collections: [page] },
});
