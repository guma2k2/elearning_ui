import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { EmailCodesForm } from "@/features/student/components/EmailCodesForm";
import { NewEmailForm } from "@/features/student/components/NewEmailForm";
import {
  SavedText,
  SettingsSection,
} from "@/features/student/components/SettingsSection";
import { useMessages } from "@/i18n/LanguageProvider";

type EmailStep =
  | { name: "current"; isChanged: boolean }
  | { name: "newEmail" }
  | { name: "codes"; newEmail: string };

interface EmailSettingsProps {
  currentEmail: string;
  isOpen: boolean;
}

export function EmailSettings({ currentEmail, isOpen }: EmailSettingsProps) {
  const { settings } = useMessages();
  const [step, setStep] = useState<EmailStep>({
    name: "current",
    isChanged: false,
  });
  const cancel = () => setStep({ name: "current", isChanged: false });

  return (
    <SettingsSection
      title={settings.email}
      text={settings.emailText}
      isOpen={isOpen}
    >
      {step.name === "current" && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="break-words font-medium">{currentEmail}</p>
            {step.isChanged && <SavedText>{settings.emailChanged}</SavedText>}
          </div>
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={() => setStep({ name: "newEmail" })}
          >
            {settings.changeEmail}
          </Button>
        </div>
      )}
      {step.name === "newEmail" && (
        <NewEmailForm
          currentEmail={currentEmail}
          onSent={(newEmail) => setStep({ name: "codes", newEmail })}
          onCancel={cancel}
        />
      )}
      {step.name === "codes" && (
        <EmailCodesForm
          currentEmail={currentEmail}
          newEmail={step.newEmail}
          onChanged={() => setStep({ name: "current", isChanged: true })}
          onCancel={cancel}
        />
      )}
    </SettingsSection>
  );
}
