import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { useMessages } from "@/i18n/LanguageProvider";

const searchSchema = z.object({ keyword: z.string().trim() });

type SearchFormValues = z.infer<typeof searchSchema>;

interface SearchFormProps {
  label: string;
  keyword: string;
  onSearch: (keyword: string) => void;
}

/** Searches in a list of the staff area. */
export function SearchForm({ label, keyword, onSearch }: SearchFormProps) {
  const { header } = useMessages();
  const { control, handleSubmit } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    values: { keyword },
  });

  return (
    <form
      role="search"
      onSubmit={handleSubmit((values) => onSearch(values.keyword))}
      className="flex h-11 max-w-[400px] flex-[1_1_220px] items-center rounded-lg bg-muted pl-1 pr-0.5 focus-within:ring-2 focus-within:ring-ring"
    >
      <div className="min-w-0 flex-1">
        <FormInput
          control={control}
          name="keyword"
          type="search"
          placeholder={label}
          aria-label={label}
          className="text-ellipsis border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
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
