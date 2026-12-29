import { RadioGroup } from "@/components/ui/RadioGroup";
import { useMessages } from "@/i18n/LanguageProvider";
import type { PaymentMethod } from "@/types/payment";

interface PaymentMethodPickerProps {
  labelId: string;
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
  disabled: boolean;
}

export function PaymentMethodPicker({
  labelId,
  value,
  onChange,
  disabled,
}: PaymentMethodPickerProps) {
  const { checkout } = useMessages();
  const options: { value: PaymentMethod; label: string; description: string }[] =
    [
      {
        value: "VNPAY",
        label: checkout.vnPay,
        description: checkout.vnPayHint,
      },
      {
        value: "SEPAY",
        label: checkout.transfer,
        description: checkout.transferHint,
      },
    ];

  return (
    <RadioGroup
      name="paymentMethod"
      aria-labelledby={labelId}
      cards
      options={options.map((option) => ({ ...option, disabled }))}
      value={value}
      onChange={(method) => onChange(method as PaymentMethod)}
    />
  );
}
