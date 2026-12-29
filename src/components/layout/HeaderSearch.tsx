"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { z } from "zod";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";
import { ROUTES } from "@/utils/constants";

const searchSchema = z.object({
  keyword: z.string().trim(),
});

type SearchFormValues = z.infer<typeof searchSchema>;

interface HeaderSearchProps {
  defaultKeyword?: string;
}

export function HeaderSearch({ defaultKeyword = "" }: HeaderSearchProps) {
  const router = useRouter();
  const { header } = useMessages();
  const { control, handleSubmit } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { keyword: defaultKeyword },
  });

  const onSubmit = ({ keyword }: SearchFormValues) => {
    router.push(
      keyword
        ? `${ROUTES.COURSES_SEARCH}?keyword=${encodeURIComponent(keyword)}`
        : ROUTES.COURSES_SEARCH
    );
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit(onSubmit)}
      className="flex min-w-0 flex-1 items-center"
    >
      <div className="min-w-0 flex-1">
        <FormInput
          control={control}
          name="keyword"
          type="search"
          placeholder={header.searchPlaceholder}
          aria-label={header.searchLabel}
          className="text-ellipsis border-0 bg-transparent pr-1 focus-visible:ring-0 focus-visible:ring-offset-0"
        />
      </div>
      <Button
        type="submit"
        size="icon"
        variant="ghost"
        aria-label={header.searchButton}
      >
        <Search className="h-[18px] w-[18px]" />
      </Button>
    </form>
  );
}
