import { SettingsSection } from "@/components/settings/SettingsSection";
import { TwoStepSettings } from "@/components/settings/TwoStepSettings";
import { useMessages } from "@/i18n/LanguageProvider";

interface SecuritySettingsProps {
  isStudent: boolean;
  isOpen: boolean;
}

export function SecuritySettings({ isStudent, isOpen }: SecuritySettingsProps) {
  const { settings } = useMessages();

  return (
    <SettingsSection
      title={settings.security}
      text={settings.securityText}
      isOpen={isOpen}
    >
      <TwoStepSettings isStudent={isStudent} isOpen={isOpen} />
    </SettingsSection>
  );
}
