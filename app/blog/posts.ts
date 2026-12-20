import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { cache } from "react";

export const base = "https://www.alexcosentino.com/blog";
export const headingId = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-$/, "");

export const posts = cache(async () => {
  const dir = path.join(process.cwd(), "content/blog");
  const files = readdirSync(dir).filter((file) => file.endsWith(".mdx"));
  const entries = await Promise.all(
    files.map(async (file) => {
      const slug = file.slice(0, -4);
      const { post, default: Content } = await import(
        `@/content/blog/${slug}.mdx`
      );
      const { title, date, description, tags = [] }: {
        title: string;
        date: string;
        description: string;
        tags?: string[];
      } = post;
      const source = readFileSync(path.join(dir, file), "utf8");
      const headings = Array.from(source.matchAll(/^## (.+)$/gm), (m) => m[1]);
      const minutes = Math.ceil(source.split(/\s+/).length / 220);
      const displayDate = new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      });
      return {
        slug,
        title,
        date,
        description,
        tags,
        displayDate,
        headings,
        minutes,
        Content,
      };
    }),
  );
  return entries.sort((a, b) => b.date.localeCompare(a.date));
});
