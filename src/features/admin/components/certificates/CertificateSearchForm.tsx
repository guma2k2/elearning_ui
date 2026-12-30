import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Search } from "lucide-react";
import { FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import { createCertificateCodeSchema } from "@/features/admin/schemas/certificateCodeSchema";
import { useMessages } from "@/i18n/LanguageProvider";

interface CertificateSearchFormProps {
  isSearching: boolean;
  onSearch: (code: string) => void;
}

export function CertificateSearchForm({
  isSearching,
  onSearch,
}: CertificateSearchFormProps) {
  const messages = useMessages();
  const { admin, header } = messages;
  const { control, handleSubmit } = useForm({
    resolver: zodResolver(createCertificateCodeSchema(messages)),
    defaultValues: { code: "" },
  });

  return (
    <form
      role="search"
      noValidate
      onSubmit={handleSubmit(({ code }) => onSearch(code))}
      className="flex flex-col gap-3 sm:flex-row sm:items-start"
    >
      <div className="min-w-0 flex-1">
        <FormInput
          control={control}
          name="code"
          label={admin.certificates.codeOrLink}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
        />
      </div>
      <Button
        type="submit"
        variant="outline"
        disabled={isSearching}
        className="sm:mt-[27px]"
      >
        {isSearching ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <Search className="h-4 w-4" aria-hidden />
        )}
        {header.searchButton}
      </Button>
    </form>
  );
}
