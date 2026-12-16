import { readFile } from "node:fs/promises";
import path from "node:path";
import { Marked } from "marked";

/** A heading's anchor: lowercase words joined by hyphens. */
export function headingId(text: string) {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z#0-9]+;/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

/** Section headings get stable ids, so search results and other articles can link to a section. */
function renderer() {
  const used = new Map<string, number>();
  return new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const base = headingId(html) || "section";
        const count = used.get(base) ?? 0;
        used.set(base, count + 1);
        const id = count ? `${base}-${count + 1}` : base;
        return `<h${depth} id="${id}">${html}</h${depth}>\n`;
      },
    },
  });
}

export async function getPostHtml(slug: string) {
  "use cache";
  const file = path.join(process.cwd(), "content", "blog", `${slug}.md`);
  const markdown = await readFile(file, "utf8");
  // The page shows the title itself, so drop the Markdown H1.
  const body = markdown.replace(/^# .*\n+/, "");
  return renderer().parse(body, { async: false });
}
