import Link from "next/link";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";

/** On a phone, the open part can be outside of the visible part of the row. */
function scrollIntoRow(link: HTMLAnchorElement | null) {
  link?.scrollIntoView({ block: "nearest", inline: "center" });
}

interface CoursePartNavProps<TPart extends string> {
  parts: { value: TPart; label: string; href: string }[];
  openPart: TPart;
  onOpen: (part: TPart) => void;
  className?: string;
}

/** The parts of a course as tabs. */
export function CoursePartNav<TPart extends string>({
  parts,
  openPart,
  onOpen,
  className,
}: CoursePartNavProps<TPart>) {
  const { teach } = useMessages();

  return (
    <nav
      aria-label={teach.course}
      className={cn(
        "-mx-4 flex gap-1 overflow-x-auto border-b px-4 pt-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
        className
      )}
    >
      {parts.map(({ value, label, href }) => {
        const isOpen = value === openPart;
        return (
          <Link
            key={value}
            ref={isOpen ? scrollIntoRow : undefined}
            href={href}
            prefetch={false}
            // A navigation would load the page again.
            onNavigate={(event) => {
              event.preventDefault();
              onOpen(value);
            }}
            aria-current={isOpen ? "page" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center whitespace-nowrap border-b-2 border-transparent px-3 font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
              isOpen && "border-primary text-primary hover:text-primary"
            )}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
