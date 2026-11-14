import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function AccordionItem({ title, children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-niksen-border">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full py-4 flex items-center justify-between text-left text-xs uppercase tracking-wider font-medium hover:text-niksen-muted transition-colors"
        aria-expanded={isOpen}
      >
        <span>{title}</span>
        <ChevronDown
          size={14}
          className={`transform transition-transform duration-200 text-niksen-muted ${
            isOpen ? 'rotate-180 text-niksen-black' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="pb-5 pt-1 text-xs text-niksen-dark leading-relaxed font-sans space-y-2">
          {children}
        </div>
      )}
    </div>
  );
}

export function Accordion({ items = [], children }) {
  if (children) {
    return <div className="divide-y divide-niksen-border border-t border-niksen-border">{children}</div>;
  }

  return (
    <div className="divide-y divide-niksen-border border-t border-niksen-border">
      {items.map((item, idx) => (
        <AccordionItem key={idx} title={item.title} defaultOpen={item.defaultOpen}>
          {item.content}
        </AccordionItem>
      ))}
    </div>
  );
}
