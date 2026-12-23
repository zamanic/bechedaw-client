"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Bell, ChevronDown, Heart, LayoutDashboard, LogOut, Menu, Package, Store, User } from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/brand/logo";
import { MessagesDrawer } from "@/components/messages/messages-drawer";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { dashboardPathFor, PUBLIC_NAV } from "@/lib/nav";
import { clearHashScrollLock, scrollToHash } from "@/lib/motion/elastic-scroll";
import { useActiveNavHref } from "@/lib/use-active-nav";
import { DURATION, EASE_OUT } from "@/lib/motion/variants";
import { initials, ROLE_LABEL, type Role } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The single sticky navbar for the whole product. Session state comes from the
 * BetterAuth client hook so the header updates the moment a user signs in or
 * out — and the root layout stays free of uncached data access.
 */
export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [clickedNavHref, setClickedNavHref] = useState<string | null>(null);
  const [activeOverride, setActiveOverride] = useState<string | null>(null);
  const overrideTimer = useRef(0);
  const trackedHref = useActiveNavHref(clickedNavHref);
  const activeHref = activeOverride ?? trackedHref;
  // The active-route rail slides between links; honour the OS motion setting by
  // snapping instead of gliding.
  const reduceMotion = useReducedMotion();

  useEffect(() => () => window.clearTimeout(overrideTimer.current), []);

  const user = session?.user as
    | { name?: string | null; email?: string | null; image?: string | null; role?: string | null }
    | undefined;
  const role = (user?.role ?? "user") as Role;
  const signedIn = Boolean(user);

  async function handleSignOut() {
    setMobileOpen(false);
    await authClient.signOut();
    toast.success("Signed out. See you soon.");
    router.replace("/");
    router.refresh();
  }

  /**
   * Hash links get our elastic rAF scroll instead of the browser's instant
   * jump. Off the landing page we navigate with `scroll: false` and let the
   * mounted HashScrollHandler animate the arrival.
   */
  function handleNavClick(event: MouseEvent<HTMLAnchorElement>, href: string) {
    setClickedNavHref(href);
    setActiveOverride(href);
    window.clearTimeout(overrideTimer.current);
    overrideTimer.current = window.setTimeout(() => setActiveOverride(null), 700);

    // Same-page Home must clear a hash and really return to the top. A plain
    // Next <Link href="/"> no-ops when only the hash changed via pushState.
    if (href === "/" && pathname === "/") {
      event.preventDefault();
      setMobileOpen(false);
      window.history.pushState(null, "", "/");
      clearHashScrollLock();
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
      return;
    }

    const hashAt = href.indexOf("#");
    if (hashAt === -1) return;

    const path = href.slice(0, hashAt) || "/";
    const hash = href.slice(hashAt);
    event.preventDefault();
    setMobileOpen(false);

    if (pathname === "/") {
      window.history.pushState(null, "", href);
      scrollToHash(hash);
      return;
    }

    router.push(`${path}${hash}`, { scroll: false });
  }

  return (
    <header
      className="bc-glass-header sticky top-0 z-40 border-b text-nav-label"
      style={{
        // LightningCSS collapses this to the WebKit prefix in the emitted CSS.
        // Keep the standard property inline so unprefixed browsers still blur.
        backdropFilter: "blur(18px) saturate(140%)",
        WebkitBackdropFilter: "blur(18px) saturate(140%)",
      }}
    >
      {/*
        Three columns on desktop (`1fr auto 1fr`): the logo and the actions take
        the equal outer tracks, so the nav in the middle track lands on the true
        centre of the header however wide either side grows. Below `lg` the nav
        is hidden and the two-track grid keeps logo left / actions right.
      */}
      <div className="bc-shell grid h-16 grid-cols-[1fr_auto] items-center gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <Logo tone="light" />

        <nav aria-label="Main" className="hidden items-center justify-center gap-1 lg:flex">
          {PUBLIC_NAV.map((item) => {
            const active = activeHref === item.href;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={(event) => handleNavClick(event, item.href)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  // Labels stay light-on-dark in *both* themes: the sticky nav
                  // paints a theme-stable deep-emerald surface, so an inactive
                  // link reads as crisp slate-200 and the active one as white,
                  // with the hover state always stepping up to white.
                  "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-nav-label-active"
                    : "text-nav-label hover:text-nav-label-active"
                )}
              >
                {item.label}
                {active ? (
                  <motion.span
                    layoutId="nav-rail"
                    transition={reduceMotion ? { duration: 0 } : { duration: DURATION.fast, ease: EASE_OUT }}
                    className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-amber"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-end gap-1.5">
          {signedIn ? (
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="hidden size-9 place-items-center rounded-full text-nav-label transition-colors hover:bg-white/10 hover:text-nav-label-active sm:grid"
            >
              <Heart className="size-4.5" />
            </Link>
          ) : null}
          {/* Reachable at every width — messaging is a primary action, so unlike
              the bell it keeps a slot on small screens too. */}
          {signedIn ? <MessagesDrawer /> : null}
          {signedIn ? (
            <span className="hidden sm:block">
              <NotificationBell />
            </span>
          ) : null}
          <ThemeToggle className="hidden sm:inline-flex" />

          {isPending ? (
            <Skeleton className="size-8 rounded-full" />
          ) : signedIn && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Account menu"
                    className="flex items-center gap-1.5 rounded-full p-0.5 outline-none transition-colors hover:bg-white/10 focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <Avatar>
                      {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                      <AvatarFallback className="bg-emerald text-xs font-semibold text-on-emerald">
                        {initials(user.name ?? "Bechedaw")}
                      </AvatarFallback>
                    </Avatar>
                    <ChevronDown className="size-3.5 text-nav-label" />
                  </button>
                }
              />
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-1 py-1.5">
                    <span className="truncate text-sm font-semibold text-ink">
                      {user.name ?? "Bechedaw member"}
                    </span>
                    <span className="truncate text-xs font-normal text-muted-foreground">
                      {user.email}
                    </span>
                    <Badge className="mt-1 w-fit rounded-full border-0 bg-amber-tint text-amber-ink">
                      {ROLE_LABEL[role]}
                    </Badge>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href={dashboardPathFor(role)} />}>
                  <LayoutDashboard /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/orders" />}>
                  <Package /> My orders
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/notifications" />}>
                  <Bell /> Notifications
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/wishlist" />}>
                  <Heart /> Wishlist
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/sell" />}>
                  <Store /> Sell an item
                </DropdownMenuItem>
                <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                  <User /> Update profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                  <LogOut /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link href="/sign-in" className={buttonVariants({ variant: "ghost" })}>
                Sign in
              </Link>
              <Link href="/sign-up" className={buttonVariants()}>
                Sign up
              </Link>
            </div>
          )}

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                  <Menu />
                </Button>
              }
            />
            <SheetContent side="right" className="w-[85%] max-w-sm p-0">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <nav aria-label="Mobile" className="flex flex-col gap-1 px-4">
                {PUBLIC_NAV.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={(event) => handleNavClick(event, item.href)}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium",
                      activeHref === item.href
                        ? "bg-muted text-ink"
                        : "text-muted-foreground hover:bg-muted hover:text-ink"
                    )}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-4 flex flex-col gap-2 border-t border-border px-4 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Appearance</span>
                  <ThemeToggle />
                </div>
                {signedIn && user ? (
                  <>
                    <Link
                      href={dashboardPathFor(role)}
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants()}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      My orders
                    </Link>
                    <Link
                      href="/notifications"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      Notifications
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      Wishlist
                    </Link>
                    <Button variant="ghost" onClick={handleSignOut}>
                      <LogOut /> Sign out
                    </Button>
                  </>
                ) : (
                  <>
                    <Link
                      href="/sign-in"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants({ variant: "outline" })}
                    >
                      Sign in
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setMobileOpen(false)}
                      className={buttonVariants()}
                    >
                      Sign up
                    </Link>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
