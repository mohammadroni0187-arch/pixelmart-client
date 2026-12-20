"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, LogOut, Menu, Search, ShoppingBag, ShoppingCart, X } from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button, buttonVariants } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/products" },
  { label: "Categories", href: "/#categories" },
  { label: "Become a Seller", href: "/#seller" },
] as const;

const Navbar = () => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Real session state from the Better Auth client (GET /api/auth/get-session).
  // While the check is pending we render the signed-out controls, then swap.
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const signedIn = user != null;
  const showCartLink = !signedIn || user?.role === "buyer";

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      router.refresh();
    } catch {
      // Server unreachable — keep the current UI; the cookie is unchanged.
    } finally {
      setSigningOut(false);
      setOpen(false);
    }
  };

  // `stacked` renders the mobile menu layout (vertical, full-width buttons);
  // otherwise the inline desktop layout is used.
  const renderAuthControls = (stacked: boolean) => {
    const stackClass = stacked ? "flex flex-col gap-2" : "flex items-center gap-2";

    if (signedIn && user) {
      return (
        <div className={stackClass}>
          <span
            className={
              stacked
                ? "flex items-center gap-2 rounded-full border bg-background py-1 pr-3 pl-1 text-sm font-medium"
                : "hidden max-w-40 items-center gap-2 rounded-full border bg-background py-1 pr-3 pl-1 text-sm font-medium lg:inline-flex"
            }
          >
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground uppercase"
            >
              {user.name.charAt(0)}
            </span>
            <span className="truncate">{user.name}</span>
          </span>
          <Button
            variant={stacked ? "outline" : "ghost"}
            size={stacked ? "lg" : "sm"}
            className={stacked ? "justify-start" : ""}
            onClick={handleSignOut}
            disabled={signingOut}
            aria-label="Sign out"
          >
            {signingOut ? (
              <LoaderCircle aria-hidden="true" className="animate-spin" />
            ) : (
              <LogOut aria-hidden="true" />
            )}
            Sign out
          </Button>
        </div>
      );
    }

    return (
      <div className={stackClass}>
        <Link
          href="/login"
          className={buttonVariants({
            variant: "outline",
            size: stacked ? "lg" : "sm",
            className: stacked ? "justify-start" : "",
          })}
        >
          Sign In
        </Link>
        <Link
          href="/signup"
          className={buttonVariants({
            variant: "default",
            size: stacked ? "lg" : "sm",
            className: stacked ? "justify-start" : "",
          })}
        >
          Sign Up
        </Link>
      </div>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex items-center gap-2"
          onClick={() => setOpen(false)}
        >
          <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <ShoppingBag className="size-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-bold tracking-tight">PixelMart</span>
        </Link>

        <div className="hidden items-center gap-6 md:flex lg:gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/products"
            aria-label="Search products"
            className={buttonVariants({ variant: "ghost", size: "icon" })}
          >
            <Search className="size-5" aria-hidden="true" />
          </Link>

          {showCartLink && (
            <Link
              href="/cart"
              aria-label="Cart"
              className={buttonVariants({ variant: "ghost", size: "icon" })}
            >
              <ShoppingCart className="size-5" aria-hidden="true" />
            </Link>
          )}

          {/* Desktop auth controls — hidden below md, shown inside the menu. */}
          <div className="hidden md:flex">{renderAuthControls(false)}</div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </nav>

      {open && (
        <div id="mobile-menu" className="border-t bg-background md:hidden">
          <nav
            aria-label="Mobile"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6"
          >
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            {showCartLink && (
              <Link
                href="/cart"
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                Cart
              </Link>
            )}
            <div
              className="mt-3 border-t pt-4"
              aria-hidden={isPending ? "true" : undefined}
            >
              {renderAuthControls(true)}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;
