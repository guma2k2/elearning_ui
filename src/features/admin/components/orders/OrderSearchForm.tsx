import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { FormDateTimeInput, FormInput } from "@/components/Form";
import { Button } from "@/components/ui/Button";
import {
  EMPTY_SEARCH,
  createOrderSearchSchema,
  type OrderSearch,
} from "@/features/admin/orderFilters";
import { useMessages } from "@/i18n/LanguageProvider";

interface OrderSearchFormProps {
  search: OrderSearch;
  onSearch: (search: OrderSearch) => void;
}

export function OrderSearchForm({ search, onSearch }: OrderSearchFormProps) {
  const messages = useMessages();
  const { admin, header } = messages;
  const { control, formState, handleSubmit, reset } = useForm<OrderSearch>({
    resolver: zodResolver(createOrderSearchSchema(messages)),
    values: search,
  });
  const isFiltered = Object.values(search).some(Boolean);

  const clear = () => {
    reset(EMPTY_SEARCH);
    if (isFiltered) onSearch(EMPTY_SEARCH);
  };

  return (
    <form
      role="search"
      noValidate
      onSubmit={handleSubmit(onSearch)}
      className="grid grid-cols-2 items-start gap-3 md:flex md:flex-wrap"
    >
      <div className="col-span-2 md:w-[340px]">
        <FormInput
          control={control}
          name="orderId"
          type="search"
          label={admin.orders.id}
          placeholder={admin.orders.idPlaceholder}
          autoComplete="off"
        />
      </div>
      <div className="min-w-0 md:w-40">
        <FormDateTimeInput
          control={control}
          name="from"
          label={admin.orders.from}
        />
      </div>
      <div className="min-w-0 md:w-40">
        <FormDateTimeInput control={control} name="to" label={admin.orders.to} />
      </div>
      <div className="col-span-2 flex gap-2 md:w-full xl:w-auto xl:pt-[27px]">
        <Button type="submit" variant="outline">
          <Search className="h-4 w-4" aria-hidden />
          {header.searchButton}
        </Button>
        {(isFiltered || formState.isDirty) && (
          <Button type="button" variant="ghost" onClick={clear}>
            {admin.orders.clear}
          </Button>
        )}
      </div>
    </form>
  );
}
