import { Check, Languages } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Language } from "@/i18n/config";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/shadcn/dropdown-menu";

const LANGUAGES: { code: Language; short: string; name: string }[] = [
  { code: Language.EN, short: "EN", name: "English" },
  { code: Language.PT_BR, short: "PT", name: "Português" },
  { code: Language.ES, short: "ES", name: "Español" },
];

/**
 * Language button for the public pages (the dashboard has its own selector in
 * the sidebar). The choice is remembered by `i18n/config`.
 */
export default function LanguageMenu() {
  const { t, i18n } = useTranslation();
  const current =
    LANGUAGES.find((language) => language.code === i18n.language) ??
    LANGUAGES[0];

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={t("components.LanguageMenu.label")}
        title={t("components.LanguageMenu.label")}
        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 font-mono text-xs tracking-wide text-foreground transition-colors hover:bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Languages className="size-4" />
        {current?.short}
      </DropdownMenuTrigger>

      <DropdownMenuContent align="end" className="min-w-40 border-border">
        {LANGUAGES.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => i18n.changeLanguage(language.code)}
            className="flex items-center justify-between gap-3"
          >
            {language.name}
            {language.code === current?.code && (
              <Check className="size-4 text-primary dark:text-brand-300" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
