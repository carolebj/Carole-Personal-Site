import { ChristmasTrim } from "./ChristmasTrim";
import { usePublicOffers } from "../usePublicOffers";
import { routePath } from "../routing/publicPath";
import { MediaImage } from "./MediaImage";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink } from "../routing/LocalizedLink";
import { useLocation, useNavigation } from "react-router";
import {
  Bars3Icon,
  RectangleStackIcon,
  DocumentTextIcon,
  MapIcon,
  ComputerDesktopIcon,
  MoonIcon,
  SunIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { ArrowRightIcon, ChevronDownIcon } from "@heroicons/react/20/solid";
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useTranslation } from "react-i18next";
import { WORK_PATH } from "../portfolioWork";
import profilePortrait from "../../assets/carole-about-portrait.avif";
import caroleLogoSymbol from "../../assets/logos/carole-CT-logo.svg";
import blogAbstractEditorial from "../../assets/blog/blog-abstract-editorial.svg";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { useDropdownSound } from "../interactions/HapticContext";
import { useTheme, type ThemePreference } from "../theme/ThemeContext";
import { toBlogPostViewModel } from "../../cms/adapters";
import { cmsImageUrl, useCmsCollection } from "../../cms/cmsContent";
import { isPublishedPost, type CmsBlogPost, type CmsImage } from "../../cms/types";

type MenuHighlight = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readingTime: string;
  featured?: boolean;
  coverImage?: CmsImage;
};

const EMPTY_BLOG_POSTS: CmsBlogPost[] = [];

type DesktopMenu = "profile" | "services" | "carnet";
type MobileAccordion = DesktopMenu | null;
// Pale plum signals interaction or the current route, never a resting tool.
const serviceToolStyle = "min-h-12 items-center border border-border-subtle bg-surface-page-muted text-text-primary transition-colors hover:border-border-accent hover:bg-surface-accent-muted hover:text-text-accent aria-[current=page]:border-border-accent aria-[current=page]:bg-surface-accent-muted aria-[current=page]:text-text-accent";

type ServiceMenuKey = "editorial" | "audit" | "communication" | "content" | "identity" | "aiAdvisory" | "other";

const getServiceMenuKey = (slug: string, index: number): ServiceMenuKey => {
  const normalizedSlug = slug.toLowerCase();

  if (normalizedSlug === "conseil-accompagnement-ia") return "aiAdvisory";
  if (normalizedSlug.includes("audit")) return "audit";
  if (normalizedSlug.includes("identite") || normalizedSlug.includes("visual-identity")) return "identity";
  if (normalizedSlug.includes("communication")) return "communication";
  if (normalizedSlug.includes("creation") || normalizedSlug.includes("content-creation")) return "content";
  if (normalizedSlug.includes("strategie") || normalizedSlug.includes("editorial-strategy")) return "editorial";

  return (["editorial", "communication", "content", "audit", "identity"] as const)[index] ?? "other";
};

const themeOptions: Array<{
  value: ThemePreference;
  labelKey: "systemTheme" | "lightTheme" | "darkTheme";
  descriptionKey: "systemThemeDescription" | "lightThemeDescription" | "darkThemeDescription";
  Icon: typeof ComputerDesktopIcon;
}> = [
  {
    value: "system",
    labelKey: "systemTheme",
    descriptionKey: "systemThemeDescription",
    Icon: ComputerDesktopIcon,
  },
  {
    value: "light",
    labelKey: "lightTheme",
    descriptionKey: "lightThemeDescription",
    Icon: SunIcon,
  },
  {
    value: "dark",
    labelKey: "darkTheme",
    descriptionKey: "darkThemeDescription",
    Icon: MoonIcon,
  },
];

function ThemeSwitcher({
  compact = false,
  onSelect,
}: {
  compact?: boolean;
  onSelect?: () => void;
}) {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const ActiveIcon = themeOptions.find((option) => option.value === theme)?.Icon ?? ComputerDesktopIcon;
  const orderedThemeOptions = [
    ...themeOptions.filter((option) => option.value !== theme),
    ...themeOptions.filter((option) => option.value === theme),
  ];

  const chooseTheme = (value: ThemePreference) => {
    setTheme(value);
    setIsOpen(false);
    onSelect?.();
  };

  if (compact) {
    return (
      <div
        className="inline-flex items-center justify-center rounded-full border border-[#e5e2e1] bg-white/72 p-1 dark:border-white/15 dark:bg-white/5"
        role="radiogroup"
        aria-label={t("nav.theme")}
      >
        {themeOptions.map(({ value, labelKey, descriptionKey, Icon }) => {
          const isActive = theme === value;

          return (
            <Tooltip key={value}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  role="radio"
                  aria-checked={isActive}
                  aria-label={t(`nav.${labelKey}`)}
                  data-sound={isActive ? undefined : "select"}
                  onClick={() => chooseTheme(value)}
                  className={`relative flex size-12 items-center justify-center rounded-full transition ${
                    isActive
                      ? "text-[#854d63] dark:text-[#f0adc4]"
                      : "text-[#6d625d] hover:text-[#854d63] dark:text-[#cdb9ae] dark:hover:text-[#f0adc4]"
                  }`}
                >
                  <Icon className="relative z-10 size-4" />
                  {isActive ? (
                    <motion.span
                      layoutId="mobile-theme-option"
                      className="absolute inset-0 rounded-full bg-[#ffd9e4]/70 dark:bg-[#854d63]/30"
                      transition={{ type: "spring", stiffness: 420, damping: 30 }}
                    />
                  ) : null}
                </button>
              </TooltipTrigger>
              <TooltipContent
                side="bottom"
                sideOffset={8}
                className="max-w-[210px] rounded-lg border border-[#e4bfb2]/70 bg-white px-3 py-2 text-left text-[#5b4137] shadow-[0_16px_44px_rgba(28,27,27,0.14)] dark:border-white/12 dark:bg-[#171312] dark:text-[#dbc9c0]"
              >
                <p className="text-[12px] font-semibold text-[#1c1b1b] dark:text-[#f8f1ec]">
                  {t(`nav.${labelKey}`)}
                </p>
                <p className="mt-1 text-[11px] leading-4">{t(`nav.${descriptionKey}`)}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    );
  }

  return (
    <motion.div
      data-sound-dropdown="theme"
      initial={false}
      animate={{ width: isOpen ? 156 : 52 }}
      transition={{ type: "spring", stiffness: 430, damping: 32 }}
      className="relative flex h-[52px] items-center justify-end overflow-hidden rounded-full border border-[#e5e2e1] bg-white/74 text-[#5b4137] shadow-[inset_0_1px_0_rgba(255,255,255,0.72)] backdrop-blur-xl dark:border-white/15 dark:bg-white/5 dark:text-[#f8f1ec]"
      role="radiogroup"
      aria-label={t("nav.theme")}
      onMouseLeave={() => setIsOpen(false)}
    >
      <AnimatePresence initial={false}>
        {isOpen ? (
          <motion.div
            key="theme-options"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 12 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-2 right-2 flex items-center justify-between"
          >
            {orderedThemeOptions.map(({ value, labelKey, descriptionKey, Icon }) => {
              const isActive = theme === value;

              return (
                <Tooltip key={value}>
                  <TooltipTrigger asChild>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      aria-label={t(`nav.${labelKey}`)}
                      data-sound={isActive ? "close" : "select"}
                      onClick={() => chooseTheme(value)}
                      className={`relative flex size-12 items-center justify-center rounded-full transition ${
                        isActive
                          ? "text-[#854d63] dark:text-[#f0adc4]"
                          : "text-[#8d7b72] hover:text-[#854d63] dark:text-[#cdb9ae] dark:hover:text-[#f0adc4]"
                      }`}
                    >
                      <Icon className="relative z-10 size-[18px]" />
                      {isActive ? (
                        <motion.span
                          layoutId="theme-option"
                          className="absolute inset-0 rounded-full border border-[#e4bfb2]/80 bg-[#ffd9e4]/52 dark:border-[#f0adc4]/30 dark:bg-[#854d63]/24"
                          transition={{ type: "spring", stiffness: 420, damping: 30 }}
                        />
                      ) : null}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    sideOffset={8}
                    className="max-w-[220px] rounded-lg border border-[#e4bfb2]/70 bg-white px-3 py-2 text-left text-[#5b4137] shadow-[0_16px_44px_rgba(28,27,27,0.14)] dark:border-white/12 dark:bg-[#171312] dark:text-[#dbc9c0]"
                  >
                    <p className="text-[12px] font-semibold text-[#1c1b1b] dark:text-[#f8f1ec]">
                      {t(`nav.${labelKey}`)}
                    </p>
                    <p className="mt-1 text-[11px] leading-4">{t(`nav.${descriptionKey}`)}</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {!isOpen ? (
          <motion.button
            key="theme-current"
            type="button"
            onClick={() => setIsOpen(true)}
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.86 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-full transition hover:bg-[#ffd9e4]/44 hover:text-[#854d63] active:scale-[0.96] dark:hover:bg-[#854d63]/30 dark:hover:text-[#f0adc4]"
            aria-label={t("nav.openTheme")}
            aria-expanded={isOpen}
          >
            <motion.span
              key={theme}
              initial={{ opacity: 0, rotate: -18, scale: 0.82 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              <ActiveIcon className="size-5" />
            </motion.span>
          </motion.button>
        ) : (
          <span
            aria-hidden="true"
            className="relative z-0 h-[52px] w-[52px] shrink-0"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openMobileAccordion, setOpenMobileAccordion] = useState<MobileAccordion>(null);
  const [desktopMenu, setDesktopMenu] = useState<DesktopMenu | null>(null);
  const desktopMenuRef = useRef<DesktopMenu | null>(null);
  const isProfileOpen = desktopMenu === "profile";
  const isServicesOpen = desktopMenu === "services";
  const isCarnetOpen = desktopMenu === "carnet";
  const playDropdown = useDropdownSound();
  const [hoveredNavId, setHoveredNavId] = useState<string | null>(null);
  const [isCompact, setIsCompact] = useState(false);
  const [isForcedOpen, setIsForcedOpen] = useState(false);
  const primaryNavRef = useRef<HTMLUListElement>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);
  const profileMenuRef = useRef<HTMLLIElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);
  const mobileAccordionTriggers = useRef<Partial<Record<DesktopMenu, HTMLButtonElement | null>>>({});
  const carnetTriggerRef = useRef<HTMLButtonElement>(null);
  const servicesTriggerRef = useRef<HTMLButtonElement>(null);
  const servicesMenuRef = useRef<HTMLLIElement>(null);
  const carnetMenuRef = useRef<HTMLLIElement>(null);
  const desktopDropdownTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const location = useLocation();
  const { location: pendingLocation } = useNavigation();
  const { data: cmsBlogPosts, usingCms: usingCmsBlogPosts, loading: loadingBlogPosts } = useCmsCollection<CmsBlogPost>("blogPost", EMPTY_BLOG_POSTS);
  const locale = i18n.language;
  const services = usePublicOffers();
  const legacyBlogPosts = useMemo(
    () => t("blog.posts", { returnObjects: true }) as MenuHighlight[],
    [t],
  );
  const menuHighlights = useMemo(
    () => usingCmsBlogPosts
      ? cmsBlogPosts.filter(isPublishedPost).map((post) => toBlogPostViewModel(post, locale))
      : legacyBlogPosts,
    [cmsBlogPosts, legacyBlogPosts, locale, usingCmsBlogPosts],
  );
  const menuHighlight = loadingBlogPosts ? undefined : menuHighlights.find((post) => post.featured) ?? menuHighlights[0];
  const menuHighlightImage = cmsImageUrl(menuHighlight?.coverImage) || blogAbstractEditorial;
  const menuHighlightIsCaseStudy = menuHighlight?.category.toLowerCase().includes("case")
    || menuHighlight?.category.toLowerCase().includes("étude");
  const serviceMenuGroups = useMemo(() => {
    const normalizedServices = services.map((service, index) => ({
      ...service,
      menuKey: getServiceMenuKey(service.slug, index),
    }));
    const groups: Array<{
      key: string;
      label: string;
      serviceKeys: ServiceMenuKey[];
    }> = [
      {
        key: "strategy",
        label: t("nav.serviceCategoryStrategy"),
        serviceKeys: ["editorial", "aiAdvisory", "audit"],
      },
      {
        key: "content",
        label: t("nav.serviceCategoryContent"),
        serviceKeys: ["communication", "content"],
      },
      {
        key: "brand",
        label: t("nav.serviceCategoryBrand"),
        serviceKeys: ["identity"],
      },
      {
        key: "other",
        label: t("nav.serviceCategoryOther"),
        serviceKeys: ["other"],
      },
    ];

    return groups
      .map((group) => ({
        ...group,
        services: normalizedServices.filter((service) => group.serviceKeys.includes(service.menuKey)),
      }))
      .filter((group) => group.services.length > 0);
  }, [services, t]);

  const cancelDesktopDropdownTimer = useCallback(() => {
    if (desktopDropdownTimerRef.current === null) return;
    window.clearTimeout(desktopDropdownTimerRef.current);
    desktopDropdownTimerRef.current = null;
  }, []);

  const updateDesktopMenu = useCallback((menu: DesktopMenu | null, withSound = false) => {
    cancelDesktopDropdownTimer();
    if (desktopMenuRef.current === menu) return;
    desktopMenuRef.current = menu;
    setDesktopMenu(menu);
    if (withSound) playDropdown(menu !== null);
  }, [cancelDesktopDropdownTimer, playDropdown]);

  const previewDesktopMenu = (menu: DesktopMenu) => {
    cancelDesktopDropdownTimer();
    setHoveredNavId(menu);
    if (desktopMenuRef.current === menu) return;
    desktopDropdownTimerRef.current = window.setTimeout(() => updateDesktopMenu(menu, true), 150);
  };

  const scheduleDesktopDropdownClose = () => {
    cancelDesktopDropdownTimer();
    desktopDropdownTimerRef.current = window.setTimeout(() => {
      updateDesktopMenu(null, true);
      setHoveredNavId(null);
    }, 120);
  };

  const activateDesktopNavLink = (id: string) => {
    updateDesktopMenu(null, true);
    setHoveredNavId(id);
  };

  // Native clicks already play their cue in the haptic provider.
  const toggleDesktopMenu = (menu: DesktopMenu) => {
    updateDesktopMenu(desktopMenuRef.current === menu ? null : menu);
  };

  const clearDesktopNavLink = (id: string) => {
    setHoveredNavId((current) => (current === id ? null : current));
  };
  const primaryDropdownLayoutTransition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.155, ease: [0.23, 1, 0.32, 1] as const };
  const primaryDropdownOpacityTransition = {
    duration: shouldReduceMotion ? 0.08 : 0.09,
    ease: [0.23, 1, 0.32, 1] as const,
  };

  const profileLinks = [
    { href: "/about", name: t("nav.about"), hint: t("nav.aboutHint"), icon: null },
    { href: WORK_PATH, name: t("nav.work"), hint: t("nav.workHint"), icon: RectangleStackIcon },
    { href: "/cv", name: t("nav.cv"), hint: t("nav.cvHint"), icon: DocumentTextIcon },
  ];
  const profileContent = ({ icon: Icon, name, hint }: typeof profileLinks[number]) => (
    <>
      {Icon ? (
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-accent text-text-accent">
          <Icon className="size-5" aria-hidden="true" />
        </span>
      ) : (
        <MediaImage src={profilePortrait} alt="" className="size-11 shrink-0 rounded-full object-cover object-top lg:absolute lg:inset-0 lg:size-full lg:rounded-none lg:object-[center_25%]" />
      )}
      {!Icon && <span aria-hidden="true" className="absolute inset-0 hidden bg-gradient-to-t from-black/95 via-black/15 to-transparent lg:block" />}
      <span className="relative min-w-0 flex-1">
        <span className={Icon ? "block font-medium" : "block font-medium lg:font-serif lg:text-3xl lg:italic"}>{name}</span>
        <span className={`mt-1 block text-xs leading-5 ${Icon ? "text-text-secondary" : "text-text-secondary lg:text-white/90"}`}>{hint}</span>
      </span>
      <ArrowRightIcon className="relative size-4 shrink-0 motion-safe:transition-transform motion-safe:group-hover/item:translate-x-0.5" aria-hidden="true" />
    </>
  );
  const navLinks = [
    { id: "home", name: t("nav.home"), href: "/" },
    { id: "profile", name: t("nav.profile"), href: "/about", hasProfileMenu: true },
    { id: "services", name: t("nav.services"), href: "/services", hasMenu: true },
    { id: "carnet", name: t("nav.carnet"), href: "/carnet/outils-inspirations", hasCarnetMenu: true },
    { id: "blog", name: t("nav.blog"), href: "/blog" },
  ];
  const getNavId = ({ pathname: path, hash }: Pick<typeof location, "pathname" | "hash">) => {
    const pathname = routePath(path);
    if (pathname === "/") return hash === "#realisations" ? "profile" : "home";
    if (pathname === "/cv" || pathname === WORK_PATH || pathname.startsWith(`${WORK_PATH}/`)) return "profile";
    return navLinks.find((link) => {
      const base = link.id === "carnet" ? "/carnet" : link.href;
      return pathname === base || pathname.startsWith(`${base}/`);
    })?.id;
  };
  const activeNavId = getNavId(location);
  const pendingNavId = pendingLocation && getNavId(pendingLocation);
  const highlightedNavId = pendingNavId ?? hoveredNavId ?? desktopMenu ?? activeNavId;
  const serviceMenuWidth = serviceMenuGroups.length > 2 ? 1000 : menuHighlight ? 820 : 620;

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const isScrollingDown = currentY > lastScrollYRef.current;

      if (currentY < 96 || !isScrollingDown) {
        setIsCompact(false);
        setIsForcedOpen(false);
      } else {
        setIsCompact(true);
        setIsForcedOpen(false);
        setIsMobileMenuOpen(false);
        setOpenMobileAccordion(null);
        updateDesktopMenu(null, true);
        setHoveredNavId(null);
      }

      lastScrollYRef.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [updateDesktopMenu]);

  useEffect(() => cancelDesktopDropdownTimer, [cancelDesktopDropdownTimer]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const menuElements = [profileMenuRef.current, servicesMenuRef.current, carnetMenuRef.current];
      if (!menuElements.some((menu) => menu?.contains(target))) {
        updateDesktopMenu(null, true);
        if (!primaryNavRef.current?.contains(target)) setHoveredNavId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [updateDesktopMenu]);

  useEffect(() => {
    if (!desktopMenu && !isMobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (isMobileMenuOpen) {
        const trigger = openMobileAccordion && mobileAccordionTriggers.current[openMobileAccordion];
        if (trigger) {
          setOpenMobileAccordion(null);
          trigger.focus();
        } else {
          setIsMobileMenuOpen(false);
          setOpenMobileAccordion(null);
          mobileTriggerRef.current?.focus();
        }
        playDropdown(false);
        return;
      }
      updateDesktopMenu(null, true);
      setHoveredNavId(null);
      const trigger = desktopMenu === "profile" ? profileTriggerRef : desktopMenu === "services" ? servicesTriggerRef : carnetTriggerRef;
      trigger.current?.focus();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [desktopMenu, isMobileMenuOpen, openMobileAccordion, playDropdown, updateDesktopMenu]);

  useEffect(() => {
    cancelDesktopDropdownTimer();
    desktopMenuRef.current = null;
    setDesktopMenu(null);
    setHoveredNavId(null);
    setIsMobileMenuOpen(false);
    setOpenMobileAccordion(null);
  }, [location.pathname, cancelDesktopDropdownTimer]);

  return (
    <>
    <AnimatePresence>
      {isCompact && !isForcedOpen ? (
        <motion.button
          type="button"
          onClick={() => {
            setIsForcedOpen(true);
            setIsCompact(false);
          }}
          initial={{ opacity: 0, y: -20, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -16, scale: 0.96 }}
          transition={{ duration: 0.22, ease: "easeOut" }}
          className="fixed left-1/2 top-3 z-[60] flex h-14 w-28 -translate-x-1/2 items-center justify-center rounded-full border border-white/35 bg-[#1c1b1b]/56 shadow-[0_18px_48px_rgba(28,27,27,0.18)] backdrop-blur-xl transition-colors hover:bg-[#1c1b1b] dark:border-white/18 dark:bg-[#f8f1ec]/72 dark:shadow-[0_18px_48px_rgba(0,0,0,0.34)] dark:hover:bg-[#f8f1ec]"
          aria-label={t("nav.openHeader")}
        >
          <MediaImage src={caroleLogoSymbol} alt="" aria-hidden="true" className="size-9 invert dark:invert-0" />
          <ChristmasTrim motif="cap" className="left-7 top-1 w-7 -rotate-[21deg] -scale-x-100" />
        </motion.button>
      ) : null}
    </AnimatePresence>

    <motion.nav
      data-sound-selections="true"
      data-portfolio-navbar="true"
      ref={(element) => { element?.toggleAttribute("inert", isCompact && !isForcedOpen); }}
      initial={false}
      animate={isCompact && !isForcedOpen ? { y: -112, opacity: 0 } : { y: 0, opacity: 1 }}
      transition={{ duration: 0.24, ease: "easeOut" }}
      className="fixed inset-x-0 top-0 z-50 border-b border-[#e5e2e1]/70 bg-white/82 backdrop-blur-xl dark:border-white/10 dark:bg-[#171312]/82"
    >
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-8 md:h-[88px] lg:px-8">
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, behavior: shouldReduceMotion ? "auto" : "smooth" })}
          className="relative flex min-h-12 min-w-12 items-center gap-2 rounded-xl px-1.5 text-[#1c1b1b] dark:text-[#f8f1ec]"
          aria-label="Carole Tonoukouen"
        >
          <ChristmasTrim motif="cap" className="z-10 -left-1 -top-0.5 w-[2.05rem] -rotate-[21deg] -scale-x-100 md:-top-1.5 md:w-[2.45rem]" />
          <MediaImage
            src={caroleLogoSymbol}
            alt=""
            aria-hidden="true"
            className="size-10 dark:invert md:size-12"
          />
          <span className="hidden h-10 w-px bg-[#854d63] dark:bg-[#d79caf] sm:block" />
          <span className="hidden w-[124px] font-serif text-[20px] italic leading-5 sm:block">
            Carole
            <br />
            Tonoukouen
          </span>
        </Link>

        <ChristmasTrim motif="lights" className="left-1/2 top-8 md:top-11 w-[47vw] -translate-y-1/2 -translate-x-1/2 sm:left-[60%] sm:w-[31vw] lg:hidden" />
        <LayoutGroup id="portfolio-primary-nav-dropdowns">
        <ul ref={primaryNavRef} className="relative hidden items-center gap-0 lg:flex">
          {navLinks.map((link) => {
            const isActive = activeNavId === link.id;
            const isHighlighted = highlightedNavId === link.id;
            const linkClass = `portfolio-nav-link group relative z-10 inline-flex h-12 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold capitalize leading-4 tracking-[1.4px] transition-colors duration-300 xl:px-4 xl:tracking-[1.8px] ${
              isHighlighted
                ? "text-[#854d63] dark:text-[#f0adc4]"
                : "text-[#5b4137] dark:text-[#dbc9c0]"
            }`;

            const hoverBackground = isHighlighted ? (
              <motion.span
                layoutId="portfolio-nav-hover-bg"
                className="absolute inset-0 rounded-full bg-[#ffd9e4]/50 dark:bg-white/8"
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              />
            ) : null;

            if (link.hasProfileMenu) {
              return (
                <li
                  key={link.id}
                  ref={profileMenuRef}
                  data-sound-dropdown="profile"
                  className="relative"
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") previewDesktopMenu("profile"); }}
                  onPointerLeave={(event) => { if (event.pointerType === "mouse") scheduleDesktopDropdownClose(); }}
                  onBlurCapture={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                      if (desktopMenuRef.current === "profile") updateDesktopMenu(null, true);
                      clearDesktopNavLink(link.id);
                    }
                  }}
                >
                  <button
                    type="button"
                    ref={profileTriggerRef}
                    aria-controls="profile-nav-panel"
                    aria-expanded={isProfileOpen}
                    className={linkClass}
                    onClick={() => toggleDesktopMenu("profile")}
                  >
                    {hoverBackground}
                    <span className="relative z-10">{link.name}</span>
                    <ChevronDownIcon aria-hidden="true" className={`relative z-10 size-4 transition-transform duration-300 motion-reduce:transition-none ${isProfileOpen ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {isProfileOpen && (
                      <div className="absolute left-1/2 top-full z-[75] w-max -translate-x-1/2 pt-4">
                        <motion.ul
                          id="profile-nav-panel"
                          layout
                          layoutId="portfolio-primary-dropdown"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ layout: primaryDropdownLayoutTransition, opacity: primaryDropdownOpacityTransition }}
                          onPointerEnter={cancelDesktopDropdownTimer}
                          className="grid w-[35rem] grid-cols-[13rem_1fr] gap-x-2 rounded-3xl border border-border-subtle bg-surface-panel p-3 text-text-primary shadow-xl"
                        >
                          {profileLinks.map((item) => (
                            <li key={item.href} className={item.icon ? "last:border-t last:border-border-subtle" : "row-span-2"}>
                              <Link
                                to={item.href}
                                aria-current={routePath(location.pathname) + location.hash === item.href ? "location" : undefined}
                                onClick={() => {
                                  updateDesktopMenu(null);
                                  clearDesktopNavLink(link.id);
                                }}
                                className={`group/item relative flex h-full gap-3 overflow-hidden rounded-2xl text-sm focus-visible:outline-offset-[-3px] ${item.icon
                                  ? "min-h-28 items-center px-4 py-5 hover:bg-surface-page-muted hover:text-text-accent"
                                  : "items-end bg-black p-4 text-white focus-visible:outline-white"}`}
                              >
                                {profileContent(item)}
                              </Link>
                            </li>
                          ))}
                        </motion.ul>
                      </div>
                    )}
                  </AnimatePresence>
                </li>
              );
            }

            if (link.hasMenu) {
              return (
                <li
                  key={link.href}
                  ref={servicesMenuRef}
                  data-sound-dropdown="services"
                  className="relative"
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") previewDesktopMenu("services"); }}
                  onPointerLeave={(event) => { if (event.pointerType === "mouse") scheduleDesktopDropdownClose(); }}
                  onBlurCapture={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                      if (desktopMenuRef.current === "services") updateDesktopMenu(null, true);
                      clearDesktopNavLink(link.id);
                    }
                  }}
                >
                  <button
                    ref={servicesTriggerRef}
                    type="button"
                    id="services-menu-trigger"
                    aria-expanded={isServicesOpen}
                    aria-controls="services-mega-menu"
                    onClick={() => toggleDesktopMenu("services")}
                    className={linkClass}
                  >
                    {hoverBackground}
                    <span className="relative z-10">{link.name}</span>
                    <ChevronDownIcon
                      className={`relative z-10 size-4 transition-transform duration-300 ${
                        isServicesOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isServicesOpen ? (
                      <div className="absolute left-1/2 top-full z-[75] w-max -translate-x-1/2 pt-4">
                        <motion.div
                          id="services-mega-menu"
                          role="region"
                          aria-labelledby="services-menu-trigger"
                          layout
                          layoutId="portfolio-primary-dropdown"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            layout: primaryDropdownLayoutTransition,
                            opacity: primaryDropdownOpacityTransition,
                          }}
                          style={{ transformOrigin: "top center", width: `min(${serviceMenuWidth}px, calc(100vw - 4rem))` }}
                          onPointerEnter={cancelDesktopDropdownTimer}
                          className="overflow-hidden rounded-[22px] border border-border-subtle bg-surface-panel p-4 text-text-primary shadow-[0_28px_90px_rgba(28,27,27,0.16)] dark:shadow-[0_28px_90px_rgba(0,0,0,0.34)]"
                      >
                        <motion.div
                          layout="position"
                          transition={{ layout: primaryDropdownLayoutTransition }}
                          className={`grid gap-5 ${menuHighlight ? "grid-cols-[minmax(0,1fr)_224px]" : "grid-cols-1"}`}
                        >
                          <div className="flex min-w-0 flex-col py-1">
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-border-subtle pb-3">
                              <h3 className="text-[12px] font-semibold uppercase tracking-[2.4px] text-text-accent">
                                {t("nav.ourServices")}
                              </h3>
                              <div className="flex flex-wrap items-center gap-2">
                                <NavLink
                                  end
                                  to="/services/orientation"
                                  onClick={() => updateDesktopMenu(null)}
                                  className={`${serviceToolStyle} inline-flex gap-2 rounded-full px-3.5 py-2 text-[11px] font-semibold`}
                                >
                                  <MapIcon aria-hidden="true" className="size-[18px] shrink-0" />
                                  {t("nav.findService")}
                                </NavLink>
                                <Link
                                  to="/services"
                                  onClick={() => updateDesktopMenu(null)}
                                  className="inline-flex h-12 items-center gap-2 whitespace-nowrap rounded-full border border-border-subtle px-3.5 text-[11px] font-semibold text-text-primary transition hover:border-border-accent hover:text-text-accent"
                                >
                                  {t("nav.allServices")}
                                </Link>
                              </div>
                            </div>
                            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,10rem),1fr))] content-start gap-x-5 gap-y-4 pt-4">
                              {serviceMenuGroups.map((group) => (
                                <section key={group.key} aria-labelledby={`service-group-${group.key}`}>
                                  <h4
                                    id={`service-group-${group.key}`}
                                    className="text-[11px] font-medium uppercase tracking-[1.8px] text-text-muted"
                                  >
                                    {group.label}
                                  </h4>
                                  <ul className="mt-3 grid gap-1.5">
                                    {group.services.map((service) => (
                                      <li key={service.slug}>
                                        <Link
                                          to={`/services/${service.slug}`}
                                          onClick={() => updateDesktopMenu(null)}
                                          className="group block rounded-xl px-2 py-2.5 transition hover:bg-surface-page-muted"
                                        >
                                          <span className="block min-w-0">
                                            <span className="block text-[14px] font-semibold leading-5 text-text-primary group-hover:text-text-accent">
                                              {service.name}
                                            </span>
                                            <span className="mt-0.5 block text-[11px] leading-4 text-text-secondary">
                                              {t(`nav.serviceDescription${service.menuKey[0].toUpperCase()}${service.menuKey.slice(1)}`)}
                                            </span>
                                          </span>
                                        </Link>
                                      </li>
                                    ))}
                                  </ul>
                                </section>
                              ))}
                            </div>
                          </div>
                          {menuHighlight ? (
                            <aside className="flex flex-col border-l border-border-subtle pl-4" aria-label={t("nav.highlight")}>
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-[11px] font-semibold uppercase tracking-[1.8px] text-text-muted">
                                  {t("nav.highlight")}
                                </span>
                                <span className="text-[10px] text-text-accent">{menuHighlight.category}</span>
                              </div>
                              <div className="mt-2.5 flex h-[92px] items-center justify-center overflow-hidden rounded-xl bg-surface-accent-muted p-3">
                                <MediaImage
                                  src={menuHighlightImage}
                                  alt=""
                                  aria-hidden="true"
                                  className="h-full w-full rounded-lg object-cover object-[center_23%]"
                                />
                              </div>
                              <h4 className="mt-3 line-clamp-3 text-[17px] font-semibold leading-[1.25] text-text-primary">
                                {menuHighlight.title}
                              </h4>
                              <p className="mt-2 line-clamp-2 text-[11px] leading-4 text-text-secondary">
                                {menuHighlight.excerpt}
                              </p>
                              <Link
                                to={`/blog/${menuHighlight.slug}`}
                                onClick={() => updateDesktopMenu(null)}
                                className="group mt-auto inline-flex items-center gap-2 pt-3 text-[11px] font-semibold text-text-accent transition hover:text-text-primary"
                              >
                                {t(menuHighlightIsCaseStudy ? "nav.readCaseStudy" : "nav.readArticle")}
                                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-1" />
                              </Link>
                            </aside>
                          ) : null}
                      </motion.div>
                        </motion.div>
                      </div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            }

            if (link.hasCarnetMenu) {
              return (
                <li
                  key={link.href}
                  ref={carnetMenuRef}
                  data-sound-dropdown="carnet"
                  className="relative"
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") previewDesktopMenu("carnet"); }}
                  onPointerLeave={(event) => { if (event.pointerType === "mouse") scheduleDesktopDropdownClose(); }}
                  onBlurCapture={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget as Node)) {
                      if (desktopMenuRef.current === "carnet") updateDesktopMenu(null, true);
                      clearDesktopNavLink(link.id);
                    }
                  }}
                >
                  <button
                    type="button"
                    ref={carnetTriggerRef}
                    aria-controls="carnet-mega-menu"
                    aria-expanded={isCarnetOpen}
                    onClick={() => toggleDesktopMenu("carnet")}
                    className={linkClass}
                  >
                    {hoverBackground}
                    <span className="relative z-10">{link.name}</span>
                    <ChevronDownIcon
                      className={`relative z-10 size-4 transition-transform duration-300 ${
                        isCarnetOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <AnimatePresence>
                    {isCarnetOpen ? (
                      <div className="absolute left-1/2 top-full z-[75] w-max -translate-x-1/2 pt-4">
                        <motion.div
                          id="carnet-mega-menu"
                          layout
                          layoutId="portfolio-primary-dropdown"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{
                            layout: primaryDropdownLayoutTransition,
                            opacity: primaryDropdownOpacityTransition,
                          }}
                          style={{ transformOrigin: "top center" }}
                          onPointerEnter={cancelDesktopDropdownTimer}
                          className="w-[392px] overflow-hidden rounded-[22px] border border-border-subtle bg-surface-panel p-4 text-text-primary shadow-[0_28px_90px_rgba(28,27,27,0.16)] dark:shadow-[0_28px_90px_rgba(0,0,0,0.34)]"
                        >
                          <motion.div
                            layout="position"
                            transition={{ layout: primaryDropdownLayoutTransition }}
                          >
                            <h3 className="border-b border-border-subtle pb-4 text-[12px] font-semibold uppercase tracking-[2.4px] text-text-accent">
                              {t("nav.carnetMenuTitle")}
                            </h3>
                            <ul className="mt-3 flex flex-col gap-1">
                            <li>
                              <Link
                                to="/carnet/outils-inspirations"
                                onClick={() => updateDesktopMenu(null)}
                                className="group block rounded-xl px-2 py-3 text-left transition-colors duration-300 hover:bg-surface-page-muted"
                              >
                                <span className="block min-w-0 leading-5">
                                  <span className="block text-[14px] font-semibold text-text-primary group-hover:text-text-accent">
                                    {t("nav.toolsAndInspirations")}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] leading-4 text-text-secondary">
                                    {i18n.language === "fr" ? "Plateformes, groupes & veille créative" : "Platforms, groups & creative research"}
                                  </span>
                                </span>
                              </Link>
                            </li>
                            <li>
                              <Link
                                to="/carnet/lectures-references"
                                onClick={() => updateDesktopMenu(null)}
                                className="group block rounded-xl px-2 py-3 text-left transition-colors duration-300 hover:bg-surface-page-muted"
                              >
                                <span className="block min-w-0 leading-5">
                                  <span className="block text-[14px] font-semibold text-text-primary group-hover:text-text-accent">
                                    {t("nav.readingsAndReferences")}
                                  </span>
                                  <span className="mt-0.5 block text-[11px] leading-4 text-text-secondary">
                                    {i18n.language === "fr" ? "Livres, articles & newsletters" : "Books, articles & newsletters"}
                                  </span>
                                </span>
                              </Link>
                            </li>
                            </ul>
                          </motion.div>
                        </motion.div>
                      </div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            }

            return (
              <li
                key={link.id}
                onMouseEnter={() => activateDesktopNavLink(link.id)}
                onMouseLeave={() => clearDesktopNavLink(link.id)}
              >
                <Link to={link.href} aria-current={isActive ? "page" : undefined} className={linkClass}>
                  {hoverBackground}
                  <span className="relative z-10">{link.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        </LayoutGroup>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeSwitcher />
          <Link
            to="/contact"
            data-sound="primary"
            className="inline-flex h-[52px] items-center whitespace-nowrap rounded-full bg-[#854d63] px-5 text-[13px] font-semibold uppercase leading-4 tracking-[1.6px] text-white shadow-sm transition hover:bg-[#6a364b] dark:bg-[#d79caf] dark:text-[#1c1415] dark:hover:bg-[#f0adc4] xl:px-6 xl:text-[14px] xl:tracking-[2px]"
          >
            {t("nav.contact")}
          </Link>
        </div>

        <button
          type="button"
          ref={mobileTriggerRef}
          aria-label={t("nav.menu")}
          data-sound-trigger="true"
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-nav-panel"
          className="flex size-12 items-center justify-center rounded-full border border-[#e5e2e1] text-[#1c1b1b] dark:border-white/15 dark:text-[#f8f1ec] lg:hidden"
          onClick={() => {
            setIsMobileMenuOpen((current) => {
              if (current) {
                setOpenMobileAccordion(null);
              }

              return !current;
            });
          }}
        >
          <span
            className="t-icon-swap size-5"
            data-state={isMobileMenuOpen ? "b" : "a"}
            aria-hidden="true"
          >
            <Bars3Icon className="t-icon size-5" data-icon="a" />
            <XMarkIcon className="t-icon size-5" data-icon="b" />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-nav-panel"
            data-sound-dropdown="mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#e5e2e1]/70 bg-white px-5 py-6 shadow-xl dark:border-white/10 dark:bg-[#171312] sm:px-6 lg:hidden"
          >
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => {
                if (link.hasProfileMenu) {
                  const isAccordionOpen = openMobileAccordion === "profile";
                  return (
                    <div key={link.id} data-sound-dropdown="mobile-profile" className="rounded-lg bg-[#fcf9f8] dark:bg-white/5">
                      <button
                        type="button"
                        ref={(element) => { mobileAccordionTriggers.current.profile = element; }}
                        onClick={() => setOpenMobileAccordion(isAccordionOpen ? null : "profile")}
                        aria-expanded={isAccordionOpen}
                        aria-controls="mobile-profile-panel"
                        className="flex min-h-12 w-full items-center justify-between gap-4 rounded-lg px-5 py-4 text-left text-[12px] focus-visible:outline-offset-[-4px] font-semibold uppercase tracking-[1.6px] text-text-accent"
                      >
                        {link.name}
                        <ChevronDownIcon aria-hidden="true" className={`size-4 shrink-0 ${isAccordionOpen ? "rotate-180" : ""}`} />
                      </button>
                      <div id="mobile-profile-panel" hidden={!isAccordionOpen} className="px-5 pb-3">
                        {profileLinks.map((item) => (
                          <Link
                            key={item.href}
                            to={item.href}
                            aria-current={routePath(location.pathname) + location.hash === item.href ? "location" : undefined}
                            onClick={() => {
                              setIsMobileMenuOpen(false);
                              setOpenMobileAccordion(null);
                            }}
                            className="group/item relative flex items-center gap-3 rounded-lg py-3 text-sm text-text-primary"
                          >
                            {profileContent(item)}
                          </Link>
                        ))}
                      </div>
                    </div>
                  );
                }

                if (link.hasMenu) {
                  const isAccordionOpen = openMobileAccordion === "services";

                  return (
                    <div key={link.id} className="overflow-hidden rounded-lg bg-[#fcf9f8] dark:bg-white/5">
                      <button
                        type="button"
                        ref={(element) => { mobileAccordionTriggers.current.services = element; }}
                        onClick={() => setOpenMobileAccordion((current) => (current === "services" ? null : "services"))}
                        className="flex w-full items-center justify-between gap-4 rounded-lg px-5 py-4 text-left text-[12px] focus-visible:outline-offset-[-4px] font-semibold uppercase tracking-[1.6px] text-[#854d63] transition hover:text-[#6a364b] dark:text-[#f0adc4] dark:hover:text-[#f8f1ec]"
                        aria-expanded={isAccordionOpen}
                        aria-controls="mobile-services-panel"
                      >
                        <span>{link.name}</span>
                        <ChevronDownIcon className={`size-4 transition-transform duration-300 ${isAccordionOpen ? "rotate-180" : ""}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {isAccordionOpen ? (
                          <motion.div
                            key="mobile-services"
                            id="mobile-services-panel"
                            data-sound-dropdown="mobile-services"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="grid gap-4 px-5 pb-5">
                              <Link
                                to="/services"
                                onClick={() => {
                                  setIsMobileMenuOpen(false);
                                  setOpenMobileAccordion(null);
                                }}
                                  className="rounded-md py-2 text-[14px] font-semibold leading-5 text-[#854d63] dark:text-[#f0adc4]"
                              >
                                {t("nav.allServices")}
                              </Link>
                              <NavLink
                                end
                                to="/services/orientation"
                                onClick={() => {
                                  setIsMobileMenuOpen(false);
                                  setOpenMobileAccordion(null);
                                }}
                                className={`${serviceToolStyle} flex gap-3 rounded-lg px-3 py-3 text-left`}
                              >
                                <MapIcon aria-hidden="true" className="size-5 shrink-0" />
                                <span className="min-w-0 flex-1 text-[13px] font-semibold">{t("nav.findService")}</span>
                                <ArrowRightIcon className="size-4 shrink-0" />
                              </NavLink>
                              {serviceMenuGroups.map((group) => (
                                <section key={group.key}>
                                  <h4 className="text-[10px] font-semibold uppercase tracking-[1.6px] text-[#99857c] dark:text-[#aa9b94]">
                                    {group.label}
                                  </h4>
                                  <div className="mt-1.5 grid gap-0.5">
                                    {group.services.map((service) => (
                                      <Link
                                        key={service.slug}
                                        to={`/services/${service.slug}`}
                                        onClick={() => {
                                          setIsMobileMenuOpen(false);
                                          setOpenMobileAccordion(null);
                                        }}
                                        className="rounded-md py-2 text-[14px] font-medium leading-5 text-[#5b4137] dark:text-[#dbc9c0]"
                                      >
                                        {service.name}
                                      </Link>
                                    ))}
                                  </div>
                                </section>
                              ))}
                              {menuHighlight ? (
                                <Link
                                to={`/blog/${menuHighlight.slug}`}
                                onClick={() => {
                                  setIsMobileMenuOpen(false);
                                  setOpenMobileAccordion(null);
                                }}
                                className="mt-2 rounded-md border border-[#854d63]/15 bg-white/70 px-3 py-3 text-[13px] font-semibold leading-5 text-[#854d63] dark:border-[#f0adc4]/20 dark:bg-white/5 dark:text-[#f0adc4]"
                              >
                                {t("nav.highlight")} · {menuHighlight.title}
                              </Link>
                              ) : null}
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                }

                if (link.hasCarnetMenu) {
                  const isAccordionOpen = openMobileAccordion === "carnet";

                  return (
                    <div key={link.id} className="overflow-hidden rounded-lg bg-[#fcf9f8] dark:bg-white/5">
                      <button
                        type="button"
                        ref={(element) => { mobileAccordionTriggers.current.carnet = element; }}
                        onClick={() => setOpenMobileAccordion((current) => (current === "carnet" ? null : "carnet"))}
                        className="flex w-full items-center justify-between gap-4 rounded-lg px-5 py-4 text-left text-[12px] focus-visible:outline-offset-[-4px] font-semibold uppercase tracking-[1.6px] text-[#854d63] transition hover:text-[#6a364b] dark:text-[#f0adc4] dark:hover:text-[#f8f1ec]"
                        aria-expanded={isAccordionOpen}
                        aria-controls="mobile-carnet-panel"
                      >
                        <span>{link.name}</span>
                        <ChevronDownIcon className={`size-4 transition-transform duration-300 ${isAccordionOpen ? "rotate-180" : ""}`} />
                      </button>
                      <AnimatePresence initial={false}>
                        {isAccordionOpen ? (
                          <motion.div
                            key="mobile-carnet"
                            id="mobile-carnet-panel"
                            data-sound-dropdown="mobile-carnet"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="grid gap-1 px-5 pb-4">
                              <Link
                                to="/carnet/outils-inspirations"
                                onClick={() => {
                                  setIsMobileMenuOpen(false);
                                  setOpenMobileAccordion(null);
                                }}
                                className="rounded-md py-2 text-[14px] font-medium leading-5 text-[#5b4137] dark:text-[#dbc9c0]"
                              >
                                {t("nav.toolsAndInspirations")}
                              </Link>
                              <Link
                                to="/carnet/lectures-references"
                                onClick={() => {
                                  setIsMobileMenuOpen(false);
                                  setOpenMobileAccordion(null);
                                }}
                                className="rounded-md py-2 text-[14px] font-medium leading-5 text-[#5b4137] dark:text-[#dbc9c0]"
                              >
                                {t("nav.readingsAndReferences")}
                              </Link>
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <Link
                    key={link.id}
                    to={link.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="rounded-lg bg-[#fcf9f8] px-4 py-4 text-[16px] font-medium capitalize leading-5 tracking-[0.6px] text-[#5b4137] dark:bg-white/5 dark:text-[#dbc9c0]"
                  >
                    {link.name}
                  </Link>
                );
              })}
              <ThemeSwitcher compact />
              <Link
                to="/contact"
                data-sound="primary"
                onClick={() => setIsMobileMenuOpen(false)}
                className="mt-2 inline-flex h-12 items-center justify-center whitespace-nowrap rounded-full bg-[#854d63] px-5 text-[12px] font-semibold uppercase leading-4 tracking-[1px] text-white dark:bg-[#d79caf] dark:text-[#1c1415]"
              >
                {t("nav.contact")}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
    </>
  );
}
