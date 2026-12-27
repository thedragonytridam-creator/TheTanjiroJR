import type { ReactNode } from 'react';

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#17211B]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export function MarkdownAnswer({ content }: { content: string }) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let listItems: { ordered: boolean; items: string[] } | null = null;

  const flushList = (key: string) => {
    if (!listItems) return;
    if (listItems.ordered) {
      blocks.push(
        <ol key={key} className="my-2.5 space-y-1.5 pl-5 list-decimal text-[15px] leading-relaxed text-[#243029]">
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ol>
      );
    } else {
      blocks.push(
        <ul key={key} className="my-2.5 space-y-1.5 pl-5 list-disc text-[15px] leading-relaxed text-[#243029]">
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInline(item)}</li>
          ))}
        </ul>
      );
    }
    listItems = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`list-end-${index}`);
      return;
    }

    const headingMatch = line.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      flushList(`list-before-h-${index}`);
      blocks.push(
        <h4
          key={`h-${index}`}
          className="mt-4 first:mt-0 mb-1.5 font-display text-[16px] font-semibold text-[#17211B]"
        >
          {renderInline(headingMatch[1])}
        </h4>
      );
      return;
    }

    const bulletMatch = line.match(/^[-*•]\s+(.+)$/);
    if (bulletMatch) {
      if (!listItems || listItems.ordered) {
        flushList(`list-switch-u-${index}`);
        listItems = { ordered: false, items: [] };
      }
      listItems.items.push(bulletMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (!listItems || !listItems.ordered) {
        flushList(`list-switch-o-${index}`);
        listItems = { ordered: true, items: [] };
      }
      listItems.items.push(orderedMatch[1]);
      return;
    }

    flushList(`list-before-p-${index}`);
    blocks.push(
      <p key={`p-${index}`} className="my-2 first:mt-0 last:mb-0 text-[15px] leading-relaxed text-[#243029]">
        {renderInline(line)}
      </p>
    );
  });

  flushList('list-final');
  return <div className="max-w-[70ch]">{blocks}</div>;
}
