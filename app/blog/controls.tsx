"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Moon, Rss, Sun } from "lucide-react";

export function Theme() {
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const root = button.current?.closest<HTMLElement>(".journal");
    try {
      if (root) root.dataset.theme = localStorage.getItem("blog-theme") || "";
    } catch {}
  }, []);
  return (
    <button
      ref={button}
      aria-label="Toggle light and dark mode"
      title="Switch theme"
      onClick={(e) => {
        const root = e.currentTarget.closest<HTMLElement>(".journal")!;
        const theme =
          getComputedStyle(root).colorScheme === "dark" ? "light" : "dark";
        root.dataset.theme = theme;
        try {
          localStorage.setItem("blog-theme", theme);
        } catch {}
      }}
    >
      <Moon className="moon" />
      <Sun className="sun" />
    </button>
  );
}

export function CopyFeed({ compact = false }: { compact?: boolean }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  async function copy() {
    const url = new URL("/blog/rss.xml", window.location.origin).href;
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      window.prompt("Copy this URL into your RSS reader", url);
    }
  }

  return (
    <button
      type="button"
      className="copy-feed"
      onClick={copy}
      title="Copy RSS feed URL"
      aria-label={copied ? "RSS feed URL copied" : "Copy RSS feed URL"}
      aria-live="polite"
    >
      {copied ? <Check /> : <Rss />}
      {copied ? "Copied!" : compact ? "RSS" : "Copy RSS feed"}
    </button>
  );
}

export function CopyCode({ text }: { text: string }) {
  const [label, setLabel] = useState("Copy code");
  return (
    <button
      aria-label={label}
      title={label}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setLabel("Copied");
        } catch {
          setLabel("Select code to copy");
        }
        setTimeout(() => setLabel("Copy code"), 1800);
      }}
    >
      {label === "Copied" ? (
        <Check />
      ) : label === "Copy code" ? (
        <Copy />
      ) : (
        label
      )}
    </button>
  );
}

export function Contents({ links }: { links: { id: string; text: string }[] }) {
  const [active, setActive] = useState("");
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const headings = links.map((l) => document.getElementById(l.id)!);
    function update() {
      const end = document.documentElement.scrollHeight - innerHeight;
      const current = headings
        .filter((h) => h.getBoundingClientRect().top <= innerHeight * 0.32)
        .pop();
      setActive(
        scrollY >= end - 2 ? (headings.at(-1)?.id ?? "") : (current?.id ?? ""),
      );
      if (bar.current)
        bar.current.style.transform = `scaleX(${scrollY / Math.max(1, end)})`;
    }
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, [links]);
  return (
    <>
      <div ref={bar} className="reading-progress" />
      <nav aria-label="Table of contents">
        <strong>On this page</strong>
        {links.map(({ id, text }) => (
          <a
            href={`#${id}`}
            key={id}
            aria-current={id === active ? "location" : undefined}
          >
            {text}
          </a>
        ))}
      </nav>
    </>
  );
}
