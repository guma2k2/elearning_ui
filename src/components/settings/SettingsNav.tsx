import {
  Globe,
  Lock,
  Mail,
  ShieldCheck,
  User,
  type LucideIcon,
} from "lucide-react";
import { SideNav } from "@/components/settings/SideNav";
import { useMessages } from "@/i18n/LanguageProvider";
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
    <SideNav
      label={settings.title}
      parts={SETTINGS_PARTS.map((part) => ({
        value: part,
        label: names[part],
        icon: PART_ICONS[part],
        href: settingsPartHref(part),
      }))}
      openPart={openPart}
      onOpen={(href) => window.history.pushState(null, "", href)}
    />
  );
}
