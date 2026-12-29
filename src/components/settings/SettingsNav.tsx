import Link from "next/link";
import {
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react";
import { useMessages } from "@/i18n/LanguageProvider";
import { cn } from "@/utils/cn";
import {
  SETTINGS_PARTS,
  settingsPartHref,
  type SettingsPart,
} from "@/utils/settingsParts";

const PART_ICONS: Record<SettingsPart, LucideIcon> = {
  profile: User,
  language: Globe,
  email: Mail,
  password: Lock,
  security: ShieldCheck,
};

/** On a phone, the open part can be outside of the visible part of the row. */
function scrollIntoRow(link: HTMLAnchorElement | null) {
  link?.scrollIntoView({ block: "nearest", inline: "center" });
}

interface SettingsNavProps {
  openPart: SettingsPart;
}

export function SettingsNav({ openPart }: SettingsNavProps) {
  const { settings } = useMessages();
  const names: Record<SettingsPart, string> = {
    profile: settings.profile,
    language: settings.place,
    email: settings.email,
    password: settings.password,
    security: settings.security,
  };

  return (
    <nav
      aria-label={settings.title}
      className="-mx-4 flex gap-1 overflow-x-auto border-b px-4 pt-1 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:flex-col md:overflow-visible md:border-0 md:p-0"
    >
      {SETTINGS_PARTS.map((part) => {
        const Icon = PART_ICONS[part];
        const isOpen = part === openPart;
        return (
          <Link
            key={part}
            ref={isOpen ? scrollIntoRow : undefined}
            href={settingsPartHref(part)}
            prefetch={false}
            // A navigation would load the page again and lose what was typed.
            onNavigate={(event) => {
              event.preventDefault();
              if (!isOpen) {
                window.history.pushState(null, "", settingsPartHref(part));
              }
            }}
            aria-current={isOpen ? "page" : undefined}
            className={cn(
              "inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap border-b-2 border-transparent px-3 font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring md:rounded-md md:border-0 md:hover:bg-accent",
              isOpen &&
                "border-primary text-primary hover:text-primary md:bg-accent"
            )}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden />
            {names[part]}
          </Link>
        );
      })}
    </nav>
  );
}
