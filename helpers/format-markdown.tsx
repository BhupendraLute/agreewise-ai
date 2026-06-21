import * as React from "react";

export function formatMarkdownText(text: string) {
  if (!text) return "";

  const lines = text.split("\n");

  return lines.map((line, lineIdx) => {
    let currentLine = line;

    // Check for markdown headers (e.g. # Header, ## Header, etc.)
    const trimmed = currentLine.trim();
    const headerMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headerMatch) {
      const level = headerMatch[1].length;
      const headerContent = headerMatch[2];

      const parts = headerContent.split("**");
      const renderedParts = parts.map((part, partIdx) => {
        if (partIdx % 2 === 1) {
          return <strong key={partIdx} className="font-semibold text-foreground">{part}</strong>;
        }
        return part;
      });

      if (level === 1) {
        return <h1 key={lineIdx} className="text-xl font-bold mt-4 mb-2 text-foreground border-b border-border pb-1">{renderedParts}</h1>;
      }
      if (level === 2) {
        return <h2 key={lineIdx} className="text-lg font-bold mt-3 mb-2 text-foreground">{renderedParts}</h2>;
      }
      return <h3 key={lineIdx} className="text-sm font-semibold mt-3 mb-1 text-foreground uppercase tracking-wide">{renderedParts}</h3>;
    }

    const isBullet = currentLine.trim().startsWith("- ") || currentLine.trim().startsWith("* ");

    if (isBullet) {
      currentLine = currentLine.trim().replace(/^[-*]\s+/, "");
    }

    // Split by ** to find bold parts
    const parts = currentLine.split("**");
    const renderedParts = parts.map((part, partIdx) => {
      if (partIdx % 2 === 1) {
        return <strong key={partIdx} className="font-semibold text-foreground">{part}</strong>;
      }
      return part;
    });

    if (isBullet) {
      return (
        <div key={lineIdx} className="flex gap-2 pl-2 my-1 items-start">
          <span className="text-primary font-bold mt-1 text-xs shrink-0">•</span>
          <span className="leading-relaxed text-sm text-foreground">{renderedParts}</span>
        </div>
      );
    }

    if (currentLine.trim() === "") {
      return <div key={lineIdx} className="h-2" />;
    }

    return (
      <p key={lineIdx} className="leading-relaxed text-sm text-foreground">
        {renderedParts}
      </p>
    );
  });
}
