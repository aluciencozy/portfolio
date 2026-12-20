import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CopyFeed } from "./controls";
import { posts } from "./posts";

export const metadata = {
  title: "Blog | Alex Cosentino",
  description:
    "Notes on building software, from Rust and networking to databases.",
};

export default async function Blog() {
  return (
    <div className="journal-index">
      <h1>
        Hey, I’m <span>Alex</span>.
      </h1>
      <p className="bio">
        I’m a software developer and computer science student at UCF. I write
        about what I’m working on, what I’m learning, and whatever else
        catches my interest.
      </p>
      <div className="writing">
        <h2>Writing</h2>
        <CopyFeed />
      </div>
      {(await posts()).map((p) => (
        <Link className="entry" key={p.slug} href={`/blog/${p.slug}`}>
          <time dateTime={p.date}>{p.displayDate}</time>
          <div>
            <h3>{p.title}</h3>
            <p>{p.description}</p>
            <small>
              {p.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
              {p.minutes} min read
            </small>
          </div>
          <ArrowUpRight className="open" />
        </Link>
      ))}
    </div>
  );
}
