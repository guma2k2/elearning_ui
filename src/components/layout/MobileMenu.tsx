"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Menu, X } from "lucide-react";
import { LoadErrorAlert } from "@/components/LoadErrorAlert";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useChangeLanguageMutation } from "@/hooks/useChangeLanguageMutation";
import { useHeaderPanel } from "@/hooks/useHeaderPanel";
import { useParentCategoriesQuery } from "@/hooks/useParentCategoriesQuery";
import { LANGUAGES, LANGUAGE_NAMES } from "@/i18n/language";
import { useLanguage, useMessages } from "@/i18n/LanguageProvider";
import { useAuthStore } from "@/store/authStore";
import { ROUTES, categorySearchRoute } from "@/utils/constants";

const PANEL_ID = "mobile-menu";
const LINK_CLASS =
  "flex min-h-11 items-center rounded-md px-3 hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Categories and language below 768px. */
export function MobileMenu() {
  const language = useLanguage();
  const messages = useMessages();
  const { common, header } = messages;
  const { rootRef, isOpen, setIsOpen } = useHeaderPanel();
  const isHydrated = useAuthStore((state) => state.isHydrated);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const categoriesQuery = useParentCategoriesQuery();
  const changeMutation = useChangeLanguageMutation();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const close = () => setIsOpen(false);

  return (
    <div ref={rootRef} className="md:hidden">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={header.menu}
        aria-expanded={isOpen}
        aria-controls={PANEL_ID}
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </Button>

      {isOpen && (
        <div
          id={PANEL_ID}
          className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y bg-popover pb-5 pt-4 text-popover-foreground shadow-lg"
        >
          <h2 className="px-4 pb-2 text-lg font-bold">{header.categories}</h2>

          {categoriesQuery.isPending ? (
            <div className="space-y-3 px-4 pb-4" aria-busy="true">
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </div>
          ) : categoriesQuery.isLoadingError ? (
            <div className="px-4 pb-4">
              <LoadErrorAlert
                title={header.categoriesFailed}
                onRetry={categoriesQuery.refetch}
              />
            </div>
          ) : categoriesQuery.data.length === 0 ? (
            <p className="px-4 pb-4 text-sm text-muted-foreground">
              {header.noCategories}
            </p>
          ) : (
            categoriesQuery.data.map((category, index) => {
              const isUnfolded = index === openIndex;
              const Chevron = isUnfolded ? ChevronUp : ChevronDown;
              return (
                <div key={category.id} className="border-t">
                  <button
                    type="button"
                    aria-expanded={isUnfolded}
                    onClick={() => setOpenIndex(isUnfolded ? null : index)}
                    className="flex min-h-12 w-full items-center justify-between gap-2 px-4 text-left font-medium hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    <span className="min-w-0 break-words">{category.name}</span>
                    <Chevron className="h-[18px] w-[18px] shrink-0" />
                  </button>
                  {isUnfolded && (
                    <ul className="pb-2 pl-5 pr-4">
                      {category.childrens.map((child) => (
                        <li key={child.id}>
                          <Link
                            href={categorySearchRoute(
                              category.name,
                              child.name
                            )}
                            onClick={close}
                            className={LINK_CLASS}
                          >
                            {child.name}
                          </Link>
                        </li>
                      ))}
                      <li>
                        <Link
                          href={categorySearchRoute(category.name)}
                          onClick={close}
                          className={`${LINK_CLASS} font-medium text-primary`}
                        >
                          {common.viewAll}
                        </Link>
                      </li>
                    </ul>
                  )}
                </div>
              );
            })
          )}

          <div
            role="group"
            aria-labelledby="mobile-language"
            className="grid grid-cols-2 gap-2 border-t px-4 pt-4"
          >
            <h2 id="mobile-language" className="col-span-2 text-lg font-bold">
              {messages.language.label}
            </h2>
            {LANGUAGES.map((option) => (
              <Button
                key={option}
                type="button"
                variant="outline"
                lang={option}
                aria-pressed={option === language}
                disabled={!isHydrated || changeMutation.isPending}
                onClick={() => changeMutation.mutate(option)}
                className="h-11 aria-pressed:border-primary aria-pressed:bg-accent aria-pressed:text-primary"
              >
                {LANGUAGE_NAMES[option]}
              </Button>
            ))}
          </div>

          {isHydrated && !isAuthenticated && (
            <div className="px-4 pt-4">
              <Button size="lg" className="w-full" asChild>
                <Link href={ROUTES.REGISTER} onClick={close}>
                  {header.getStarted}
                </Link>
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
