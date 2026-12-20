import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CopyFeed, Theme } from "./controls";
import "./blog.css";

export const metadata = {
  alternates: { types: { "application/rss+xml": "/blog/rss.xml" } },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="journal" suppressHydrationWarning>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{document.querySelector('.journal').dataset.theme=localStorage.getItem('blog-theme')||''}catch{}`,
        }}
      />
      <header>
        <div className="frame">
          <Link className="brand" href="/">
            <svg width="28" height="26" viewBox="0 0 28 26" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 24 11 2h6L6 24zm10 0L19 6l9 18h-6l-3-6-3 6Z"
              />
            </svg>
            Alex Cosentino
          </Link>
          <nav>
            <Link href="/blog">Blog</Link>
            <Link href="/">
              Portfolio <ArrowUpRight />
            </Link>
            <Theme />
          </nav>
        </div>
      </header>
      <main className="frame">{children}</main>
      <footer className="frame">
        <span>© Alex Cosentino</span>
        <a href="https://github.com/aluciencozy">
          GitHub <ArrowUpRight />
        </a>
        <CopyFeed compact />
      </footer>
    </div>
  );
}
