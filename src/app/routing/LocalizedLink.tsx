import { forwardRef, type ComponentPropsWithoutRef } from "react";
import {
  Link as RouterLink, NavLink as RouterNavLink, Navigate as Redirect, useLocation,
  type LinkProps, type NavLinkProps, type NavigateProps, type To,
} from "react-router";
import { languageAt, publicPath, siteDestination } from "./publicPath";

/** Preserve relative destinations, state, anchors and the router's normal link behaviour. */
function useDestination(to: To): To {
  const lang = languageAt(useLocation().pathname);
  if (typeof to === "string") return publicPath(to, lang);
  return to.pathname ? { ...to, pathname: publicPath(to.pathname, lang) } : to;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link({ to, ...props }, ref) {
  return <RouterLink ref={ref} to={useDestination(to)} {...props} />;
});

type SiteLinkProps = Omit<ComponentPropsWithoutRef<"a">, "target" | "rel">;

/** Native anchors also work in the initial HTML, with no popup script. */
export const SiteLink = forwardRef<HTMLAnchorElement, SiteLinkProps>(function SiteLink(
  { href, children, ...props }, ref,
) {
  const en = languageAt(useLocation().pathname) === "en";
  const link = siteDestination(href, typeof window === "undefined" ? undefined : window.location.origin);
  if (!link) return <>{children}</>;
  if (link.kind === "page" && !props.download) {
    return <Link ref={ref} to={link.href} {...props}>{children}</Link>;
  }
  const hint = en ? "Opens in a new tab" : "S’ouvre dans un nouvel onglet";
  const external = link.kind === "external"
    ? { target: "_blank", rel: "noopener noreferrer", "aria-description": hint, title: hint }
    : {};
  return <a ref={ref} href={link.href} {...external} {...props}>{children}</a>;
});

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink({ to, ...props }, ref) {
  return <RouterNavLink ref={ref} to={useDestination(to)} {...props} />;
});

export function Navigate({ to, ...props }: NavigateProps) {
  return <Redirect to={useDestination(to)} {...props} />;
}
