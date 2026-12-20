import type { MDXComponents } from "mdx/types";
import { isValidElement } from "react";
import hljs from "highlight.js/lib/core";
import rust from "highlight.js/lib/languages/rust";
import bash from "highlight.js/lib/languages/bash";
import { CopyCode } from "./app/blog/controls";
import { headingId } from "./app/blog/posts";

hljs.registerLanguage("rust", rust);
hljs.registerLanguage("bash", bash);

const components: MDXComponents = {
  h2: ({ children }) => <h2 id={headingId(String(children))}>{children}</h2>,
  pre: ({ children }) => {
    if (!isValidElement<{ children: string; className?: string }>(children))
      return <pre>{children}</pre>;
    const text = children.props.children.trimEnd();
    const language =
      children.props.className?.replace("language-", "") ?? "text";
    return (
      <div className="snippet">
        <div>
          {language}
          <CopyCode text={text} />
        </div>
        <pre>
          {hljs.getLanguage(language) ? (
            <code
              dangerouslySetInnerHTML={{
                __html: hljs.highlight(text, { language }).value,
              }}
            />
          ) : (
            <code>{text}</code>
          )}
        </pre>
      </div>
    );
  },
};
export function useMDXComponents() {
  return components;
}
