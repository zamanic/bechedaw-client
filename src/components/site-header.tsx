"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  Store,
  User,
} from "lucide-react";
import { toast } from "sonner";

import { Logo } from "@/components/brand/logo";
import { MessagesDrawer } from "@/components/messages/messages-drawer";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { dashboardPathFor, isActivePath, PUBLIC_NAV } from "@/lib/nav";
import { initials, type Role } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Live-parity header: pale mint announcement bar + white sticky nav bar. */
export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");

  const user = session?.user as
    | { name?: string | null; email?: string | null; image?: string | null; role?: string | null }
    | undefined;
  const role = (user?.role ?? "user") as Role;
  const signedIn = Boolean(user);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = query.trim();
    setMobileOpen(false);
    router.push(q ? `/browse?q=${encodeURIComponent(q)}` : "/browse");
  }

  async function handleSignOut() {
    setMobileOpen(false);
    await authClient.signOut();
    toast.success("Signed out. See you soon.");
    router.replace("/");
    router.refresh();
  }

  const linkClass = (href: string) =>
    cn(
      "rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
      isActivePath(pathname, href)
        ? "text-emerald"
        : "text-slate-700 hover:bg-emerald-50/70 hover:text-emerald"
    );

  return (
    <>
      <div className="bg-[#e8f2ed] text-xs text-emerald-950 sm:text-[13px]">
        <div className="bc-shell flex items-center justify-center py-2 text-center">
          <Link href="/about" className="hover:underline">
            A little change can make a big difference.{" "}
            <span className="font-semibold">Discover our story →</span>
          </Link>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 text-slate-800 backdrop-blur">
        <div className="bc-shell flex h-16 items-center justify-between gap-4">
          <Logo />

          <nav aria-label="Main" className="hidden items-center gap-0.5 xl:flex">
            {PUBLIC_NAV.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={linkClass(item.href)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <form onSubmit={handleSearch} className="hidden items-center lg:flex" role="search">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search finds..."
                  aria-label="Search listings"
                  className="h-9 w-40 rounded-full border-slate-200 bg-slate-50 pr-3 pl-8 text-xs focus:w-52 focus:border-emerald focus:bg-white xl:w-48"
                />
              </div>
            </form>

            {signedIn ? <MessagesDrawer className="hidden md:inline-flex" /> : null}
            {signedIn ? (
              <span className="hidden sm:block">
                <NotificationBell />
              </span>
            ) : null}
            <ThemeToggle className="hidden sm:inline-flex" />

            {isPending ? (
              <Skeleton className="size-9 rounded-full" />
            ) : signedIn && user ? (
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <button
                      type="button"
                      aria-label="Account menu"
                      className="flex items-center gap-1 rounded-full p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-emerald/40"
                    >
                      <Avatar className="size-9">
                        {user.image ? <AvatarImage src={user.image} alt="" /> : null}
                        <AvatarFallback className="bg-emerald text-xs font-semibold text-white">
                          {initials(user.name ?? user.email ?? "Bechedaw")}
                        </AvatarFallback>
                      </Avatar>
                      <ChevronDown className="size-3.5 text-slate-500" />
                    </button>
                  }
                />
                <DropdownMenuContent align="end" className="w-60">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel className="flex flex-col gap-0.5 py-1.5">
                      <span className="truncate text-sm font-semibold text-ink">
                        {user.name ?? "Bechedaw member"}
                      </span>
                      <span className="truncate text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
                    </DropdownMenuLabel>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem render={<Link href={dashboardPathFor(role)} />}>
                    <LayoutDashboard /> Dashboard
                  </DropdownMenuItem>
                  {role === "seller" ? (
                    <DropdownMenuItem render={<Link href="/dashboard/seller?tab=listings" />}>
                      <Store /> My listings
                    </DropdownMenuItem>
                  ) : null}
                  <DropdownMenuItem render={<Link href="/orders" />}>
                    <Package /> My orders
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/dashboard/user?tab=wishlist" />}>
                    <Heart /> Wishlist
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/notifications" />}>
                    <Bell /> Notifications
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/become-a-seller" />}>
                    <Store /> Sell an item
                  </DropdownMenuItem>
                  <DropdownMenuItem render={<Link href="/dashboard/profile" />}>
                    <User /> Profile settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem variant="destructive" onClick={handleSignOut}>
                    <LogOut /> Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:text-emerald"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className={cn(buttonVariants(), "rounded-xl bg-emerald px-4 text-white hover:bg-emerald/90")}
                >
                  Sign up
                </Link>
              </div>
            )}

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button variant="ghost" size="icon-lg" className="xl:hidden" aria-label="Open menu">
                    <Menu />
                  </Button>
                }
              />
              <SheetContent side="right" className="w-[85%] max-w-sm p-0">
                <SheetHeader>
                  <SheetTitle>
                    <Logo showWord />
                  </SheetTitle>
                </SheetHeader>
                <form onSubmit={handleSearch} className="px-4 pt-2">
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search finds..."
                    className="rounded-xl"
                  />
                </form>
                <nav aria-label="Mobile" className="mt-3 flex flex-col gap-1 px-4">
                  {PUBLIC_NAV.map((item) => (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-emerald-50"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-4 flex flex-col gap-2 border-t px-4 pt-4">
                  {signedIn ? (
                    <>
                      <Link
                        href={dashboardPathFor(role)}
                        onClick={() => setMobileOpen(false)}
                        className={buttonVariants()}
                      >
                        Dashboard
                      </Link>
                      {role === "seller" ? (
                        <Link
                          href="/dashboard/seller?tab=listings"
                          onClick={() => setMobileOpen(false)}
                          className={buttonVariants({ variant: "outline" })}
                        >
                          My listings
                        </Link>
                      ) : null}
                      <Link
                        href="/orders"
                        onClick={() => setMobileOpen(false)}
                        className={buttonVariants({ variant: "outline" })}
                      >
                        My orders
                      </Link>
                      <Link
                        href="/dashboard/profile"
                        onClick={() => setMobileOpen(false)}
                        className={buttonVariants({ variant: "outline" })}
                      >
                        Profile settings
                      </Link>
                      <Button variant="ghost" onClick={handleSignOut}>
                        Log out
                      </Button>
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className={buttonVariants({ variant: "outline" })}
                      >
                        Log in
                      </Link>
                      <Link
                        href="/register"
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
    </>
  );
}
