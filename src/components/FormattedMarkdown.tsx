import React from "react";

interface FormattedMarkdownProps {
  content: string;
}

// Sub-helper to parse inline bolds (**text**)
export function renderInlineFormatting(text: string): React.ReactNode[] {
  const regex = /\*\*([^*]+)\*\*/g;
  const result: React.ReactNode[] = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      result.push(text.substring(lastIndex, match.index));
    }
    result.push(
      <strong key={match.index} className="font-semibold text-charcoal">
        {match[1]}
      </strong>
    );
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    result.push(text.substring(lastIndex));
  }

  return result.length > 0 ? result : [text];
}

export default function FormattedMarkdown({ content }: FormattedMarkdownProps) {
  if (!content) return null;

  const lines = content.split("\n");

  return (
    <div className="space-y-3">
      {lines.map((line, idx) => {
        const trimmedLine = line.trim();

        // 1. Headings
        if (trimmedLine.startsWith("### ")) {
          const text = trimmedLine.slice(4);
          return (
            <h3 key={idx} className="text-base font-display font-bold text-charcoal pt-3 pb-1 first:pt-0">
              {renderInlineFormatting(text)}
            </h3>
          );
        }
        if (trimmedLine.startsWith("## ")) {
          const text = trimmedLine.slice(3);
          return (
            <h2 key={idx} className="text-lg font-display font-bold text-charcoal pt-4 pb-1 first:pt-0">
              {renderInlineFormatting(text)}
            </h2>
          );
        }
        if (trimmedLine.startsWith("# ")) {
          const text = trimmedLine.slice(2);
          return (
            <h1 key={idx} className="text-xl font-display font-bold text-charcoal pt-4 pb-2 first:pt-0">
              {renderInlineFormatting(text)}
            </h1>
          );
        }

        // 2. Unordered lists
        if (trimmedLine.startsWith("- ") || trimmedLine.startsWith("* ")) {
          const text = trimmedLine.slice(2);
          return (
            <ul key={idx} className="list-disc list-inside pl-4 text-sm text-charcoal/90 font-light my-1 leading-relaxed">
              <li>{renderInlineFormatting(text)}</li>
            </ul>
          );
        }

        // 3. Empty spacer lines
        if (trimmedLine === "") {
          return <div key={idx} className="h-1.5" />;
        }

        // 4. Regular paragraph text
        return (
          <p key={idx} className="text-sm text-charcoal font-light leading-relaxed">
            {renderInlineFormatting(line)}
          </p>
        );
      })}
    </div>
  );
}
