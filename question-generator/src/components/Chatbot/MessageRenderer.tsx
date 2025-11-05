import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { renderWithLatex } from "./RenderWithLatex";

interface MessageProps {
  msg: { content: string };
}

const MessageRenderer: React.FC<MessageProps> = ({ msg }) => {
  return (
    <div className="text-gray-800 leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          // Override paragraph rendering
          p({ children }) {
            return <p>{children.map((child) => {
              if (typeof child === "string") return renderTextWithLatex(child);
              return child;
            })}</p>;
          },
          // Optionally handle headings, list items, etc.
          li({ children }) {
            return <li>{children.map((child) => typeof child === "string" ? renderTextWithLatex(child) : child)}</li>;
          },
        }}
      >
        {msg.content}
      </ReactMarkdown>
    </div>
  );
};

export default MessageRenderer;