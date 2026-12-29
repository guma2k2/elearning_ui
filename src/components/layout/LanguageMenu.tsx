"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/DropdownMenu";
import { useChangeLanguageMutation } from "@/hooks/useChangeLanguageMutation";
import { LANGUAGES, LANGUAGE_NAMES } from "@/i18n/language";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";

export function LanguageMenu() {
  const language = useLanguage();
  const messages = useMessages();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const changeMutation = useChangeLanguageMutation();

  return (
    <DropdownMenu
      label={messages.language.label}
      trigger={
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="px-2"
          aria-label={`${messages.language.label}: ${LANGUAGE_NAMES[language]}`}
          disabled={!isHydrated || changeMutation.isPending}
        >
          <Globe className="h-4 w-4" />
          {language.toUpperCase()}
          <ChevronDown className="h-4 w-4" />
        </Button>
      }
    >
      {LANGUAGES.map((option) => (
        <DropdownMenuItem
          key={option}
          lang={option}
          aria-current={option === language}
          onClick={() => changeMutation.mutate(option)}
        >
          <span className="flex-1">{LANGUAGE_NAMES[option]}</span>
          {option === language && <Check className="h-4 w-4" />}
        </DropdownMenuItem>
      ))}
    </DropdownMenu>
  );
}
