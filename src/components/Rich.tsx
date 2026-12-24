"use client";

import katex from "katex";
import { Fragment } from "react";

function Marked({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("**") && p.endsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
        if (p.startsWith("`") && p.endsWith("`"))
          return (
            <code key={i} className="rounded bg-stone-200/70 px-1.5 py-0.5 font-mono text-[0.85em] text-rose-700">
              {p.slice(1, -1)}
            </code>
          );
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

/** Renders text with $inline maths$, **bold** and `code`. */
export function Rich({ children }: { children: string }) {
  // Split on maths first so that bold markers may wrap maths too.
  const bold = /^\*\*(.*)\*\*$/.exec(children);
  const source = bold && children.indexOf("**", 2) === children.length - 2 ? bold[1] : children;
  const parts = source.split(/(\$[^$]+\$)/g);
  const body = parts.map((p, i) =>
    p.length > 2 && p.startsWith("$") && p.endsWith("$") ? (
      <span
        key={i}
        dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(1, -1), { throwOnError: false, strict: false }) }}
      />
    ) : (
      <Marked key={i} text={p} />
    ),
  );
  return source !== children ? <strong>{body}</strong> : <>{body}</>;
}
