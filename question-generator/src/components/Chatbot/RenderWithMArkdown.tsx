import React from "react";
import { BlockMath, InlineMath } from "react-katex";
import "katex/dist/katex.min.css";
import ReactMarkdown from "react-markdown";

export const renderWithMarkdownAndLatex = (text: any) => {
  if (typeof text !== "string") {
    if (text === null || text === undefined) return null;
    text = String(text);
  }

  if (!text.trim()) return null;

  // Extract LaTeX and replace with placeholders
  const latexMap = new Map<string, { type: "block" | "inline"; math: string }>();
  let placeholder = 0;

  // Extract block LaTeX first ($$...$$)
  let processedText = text.replace(/\$\$([^$]+)\$\$/g, (match, math) => {
    const key = `__LATEX_BLOCK_${placeholder}__`;
    latexMap.set(key, { type: "block", math: math.trim() });
    placeholder++;
    return key;
  });

  // Extract inline LaTeX ($...$)
  processedText = processedText.replace(/\$([^$]+)\$/g, (match, math) => {
    const key = `__LATEX_INLINE_${placeholder}__`;
    latexMap.set(key, { type: "inline", math: math.trim() });
    placeholder++;
    return key;
  });

  return (
    <ReactMarkdown
      components={{
        p: ({ node, children, ...props }) => (
          <p className="mb-4" {...props}>
            {restoreLatex(children, latexMap)}
          </p>
        ),
        strong: ({ node, children, ...props }) => (
          <strong className="font-bold" {...props}>
            {children}
          </strong>
        ),
        em: ({ node, children, ...props }) => (
          <em className="italic" {...props}>
            {children}
          </em>
        ),
        code: ({ node, inline, children, ...props }) =>
          inline ? (
            <code className="bg-gray-200 px-2 rounded font-mono text-sm" {...props}>
              {children}
            </code>
          ) : (
            <code className="bg-gray-900 text-white p-3 rounded block overflow-x-auto text-sm" {...props}>
              {children}
            </code>
          ),
        a: ({ node, children, href, ...props }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 hover:underline"
            {...props}
          >
            {children}
          </a>
        ),
        h1: ({ node, children, ...props }) => (
          <h1 className="text-2xl font-bold mb-3 mt-4" {...props}>
            {children}
          </h1>
        ),
        h2: ({ node, children, ...props }) => (
          <h2 className="text-xl font-bold mb-2 mt-3" {...props}>
            {children}
          </h2>
        ),
        h3: ({ node, children, ...props }) => (
          <h3 className="text-lg font-bold mb-2 mt-2" {...props}>
            {children}
          </h3>
        ),
        ul: ({ node, children, ...props }) => (
          <ul className="list-disc list-inside mb-3" {...props}>
            {children}
          </ul>
        ),
        ol: ({ node, children, ...props }) => (
          <ol className="list-decimal list-inside mb-3" {...props}>
            {children}
          </ol>
        ),
        li: ({ node, children, ...props }) => (
          <li className="mb-1" {...props}>
            {children}
          </li>
        ),
        blockquote: ({ node, children, ...props }) => (
          <blockquote className="border-l-4 border-gray-300 pl-4 italic text-gray-600 my-3" {...props}>
            {children}
          </blockquote>
        ),
        text: ({ node, children, ...props }) => {
          return restoreLatex(children, latexMap);
        },
      }}
    >
      {processedText}
    </ReactMarkdown>
  );
};

const restoreLatex = (
  children: React.ReactNode,
  latexMap: Map<string, { type: "block" | "inline"; math: string }>
): React.ReactNode => {
  if (typeof children === "string") {
    const parts: React.ReactNode[] = [];
    let lastIdx = 0;
    const regex = /__LATEX_(BLOCK|INLINE)_\d+__/g;
    let match;

    while ((match = regex.exec(children)) !== null) {
      if (match.index > lastIdx) {
        parts.push(children.substring(lastIdx, match.index));
      }

      const latex = latexMap.get(match[0]);
      if (latex) {
        if (latex.type === "block") {
          parts.push(
            <div key={match[0]} className="my-4 flex justify-center overflow-x-auto">
              <BlockMath math={latex.math} />
            </div>
          );
        } else {
          parts.push(<InlineMath key={match[0]} math={latex.math} />);
        }
      }

      lastIdx = match.index + match[0].length;
    }

    if (lastIdx < children.length) {
      parts.push(children.substring(lastIdx));
    }

    return parts;
  }

  if (Array.isArray(children)) {
    return children.map((child, idx) => (
      <React.Fragment key={idx}>{restoreLatex(child, latexMap)}</React.Fragment>
    ));
  }

  return children;
};