import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Contents } from "../controls";
import { headingId, posts, base } from "../posts";

export const dynamicParams = false;
export async function generateStaticParams() {
  return (await posts()).map(({ slug }) => ({ slug }));
}
async function findPost({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  return (await posts()).find((p) => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: PageProps<"/blog/[slug]">) {
  const p = await findPost(props);
  return {
    title: `${p.title} | Alex Cosentino`,
    description: p.description,
    openGraph: {
      type: "article",
      title: p.title,
      url: `${base}/${p.slug}`,
      publishedTime: p.date,
      authors: ["Alex Cosentino"],
    },
  };
}
export default async function Article(props: PageProps<"/blog/[slug]">) {
  const p = await findPost(props);
  return (
    <article>
      <div className="intro">
        <Link href="/blog">
          <ArrowLeft /> Blog
        </Link>
        <h1>{p.title}</h1>
        <div className="byline">
          <b>Alex Cosentino</b>
          <time dateTime={p.date}>{p.displayDate}</time>
          <span>{p.minutes} min read</span>
        </div>
      </div>
      <div className="columns">
        <aside>
          <Contents
            links={p.headings.map((text) => ({ text, id: headingId(text) }))}
          />
        </aside>
        <div className="prose">
          <p.Content />
          <Link href="/blog" className="back">
            <ArrowLeft /> All posts
          </Link>
        </div>
      </div>
    </article>
  );
}
