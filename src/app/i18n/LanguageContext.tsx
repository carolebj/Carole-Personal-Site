import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router";
import { publicPath } from "../routing/publicPath";
import "./i18n";

export type Lang = "fr" | "en";

export const langLabels: Record<Lang, string> = {
  fr: "Français",
  en: "English",
};

/**
 * Thin wrapper around react-i18next to keep a simple API
 * for language switching (Navbar, Footer) and animation keys.
 */
export function useLang() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const lang = (i18n.language || "fr") as Lang;

  const setLang = (newLang: Lang) => {
    const pathname = publicPath(location.pathname, newLang);
    if (pathname !== location.pathname) {
      void navigate({ pathname, search: location.search, hash: location.hash }, {
        state: location.state, preventScrollReset: true,
      });
    }
  };

  return { lang, setLang };
}
