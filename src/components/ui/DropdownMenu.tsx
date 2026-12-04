import React, { useState, useRef, useEffect } from "react";

interface DropdownMenuProps {
  trigger: (props: {
    isOpen: boolean;
    toggle: () => void;
    ariaProps: {
      "aria-expanded": boolean;
      "aria-haspopup": "menu" | "dialog";
    };
  }) => React.ReactNode;
  children: (props: { close: () => void }) => React.ReactNode;
  align?: "left" | "right";
  widthClass?: string;
  label: string;
}

export const DropdownMenu: React.FC<DropdownMenuProps> = ({
  trigger,
  children,
  align = "right",
  widthClass = "w-72",
  label,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      {trigger({
        isOpen,
        toggle: () => setIsOpen((prev) => !prev),
        ariaProps: {
          "aria-expanded": isOpen,
          "aria-haspopup": "dialog",
        },
      })}

      {isOpen && (
        <div
          role="dialog"
          aria-label={label}
          className={`absolute z-40 mt-2 ${
            align === "right" ? "right-0" : "left-0"
          } ${widthClass} rounded-xl bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 shadow-lg ring-1 ring-black/5 overflow-hidden`}
        >
          {children({ close: () => setIsOpen(false) })}
        </div>
      )}
    </div>
  );
};
