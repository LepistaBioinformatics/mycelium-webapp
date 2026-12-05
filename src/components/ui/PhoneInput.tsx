import { ComponentProps } from "react";
import { useTranslation } from "react-i18next";
import { TextInput } from "@/components/ui/Input";
import {
  internationalPhone,
  maskPhone,
  phoneCountry,
  phoneExample,
} from "@/functions/phone";

interface Props
  extends Omit<ComponentProps<typeof TextInput>, "value" | "onChange" | "type"> {
  value: string;
  onChange: (value: string) => void;
  /** ISO code of the account's country; guessed from the language if unset. */
  country?: string | null;
}

/**
 * Phone field with a mask. Numbers are formatted while typing for `country`
 * (or for their own country when they start with "+"), and a complete number
 * becomes international when the field loses focus, so that is the form that
 * gets saved.
 */
export default function PhoneInput({
  value,
  onChange,
  onBlur,
  country,
  ...props
}: Props) {
  const { i18n } = useTranslation();
  const region = phoneCountry(country, i18n.language);

  return (
    <TextInput
      type="tel"
      inputMode="tel"
      autoComplete="tel"
      placeholder={phoneExample(region)}
      {...props}
      value={value}
      onChange={(event) =>
        onChange(maskPhone(event.target.value, region, value))
      }
      onBlur={(event) => {
        const international = internationalPhone(value, region);
        if (international !== value) onChange(international);
        onBlur?.(event);
      }}
    />
  );
}
