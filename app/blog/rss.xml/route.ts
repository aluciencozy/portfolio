import { base, posts } from "../posts";

export const dynamic = "force-static";
const escape = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export async function GET() {
  const items = (await posts()).map(
    (p) => `<item><title>${escape(p.title)}</title>
    <link>${base}/${p.slug}</link><guid>${base}/${p.slug}</guid>
    <description>${escape(p.description)}</description>
    <pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
    <rss version="2.0"><channel><title>Alex Cosentino</title><link>${base}</link>
    <description>Alex Cosentino’s engineering blog</description>${items.join("")}</channel></rss>`,
    { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } },
  );
}
