import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/utils/cn";

/** On a phone, the open part can be outside of the visible part of the row. */
function scrollIntoRow(link: HTMLAnchorElement | null) {
  link?.scrollIntoView({ block: "nearest", inline: "center" });
}

interface SideNavProps<TPart extends string> {
  label: string;
  parts: readonly {
    value: TPart;
    label: string;
    icon: LucideIcon;
    href: string;
  }[];
  openPart: TPart;
  onOpen: (href: string) => void;
}

/** Parts of a page, beside it or as a row above it on a phone. */
export function SideNav<TPart extends string>({
  label,
  parts,
  openPart,
  onOpen,
}: SideNavProps<TPart>) {
  return (
    <nav
      aria-label={label}
      className="-mx-4 flex gap-1 overflow-x-auto border-b px-4 pt-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:flex-col md:overflow-visible md:border-0 md:p-0"
    >
      {parts.map(({ value, label: name, icon: Icon, href }) => {
        const isOpen = value === openPart;
        return (
          <Link
            key={value}
            ref={isOpen ? scrollIntoRow : undefined}
            href={href}
            prefetch={false}
            // A navigation would load the page again and lose what was typed.
            onNavigate={(event) => {
              event.preventDefault();
              if (!isOpen) onOpen(href);
            }}
            aria-current={isOpen ? "page" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 border-transparent px-3 font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:rounded-md md:border-0 md:hover:bg-accent",
              isOpen &&
                "border-primary text-primary hover:text-primary md:bg-accent"
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
            {name}
          </Link>
        );
      })}
    </nav>
  );
}
