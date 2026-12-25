"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingCart, X } from "lucide-react";

import { ProfileMenu } from "@/components/layout/profile-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button, buttonVariants } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { fetchCart } from "@/lib/cart";
import { isAbortError } from "@/lib/products";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/products" },
  { label: "Categories", href: "/#categories" },
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

const ICON_BUTTON_CLASS =
  "size-10 rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary";

const Navbar = () => {
  const [open, setOpen] = useState(false);

  // Real session state from the Better Auth client (GET /api/auth/get-session).
  // While the check is pending we render the signed-out controls, then swap.
  const { data: session, isPending } = authClient.useSession();
  const user = session?.user;
  const signedIn = user != null;
  const isBuyer = user?.role === "buyer";
  const showCartLink = !signedIn || isBuyer;
  const [cartBadge, setCartBadge] = useState<{
    userId: string;
    count: number;
  } | null>(null);
  const [cartRefreshTick, setCartRefreshTick] = useState(0);

  useEffect(() => {
    const handleCartUpdated = () => {
      setCartRefreshTick((value) => value + 1);
    };
    window.addEventListener("pixelmart:cart-updated", handleCartUpdated);
    return () => {
      window.removeEventListener("pixelmart:cart-updated", handleCartUpdated);
    };
  }, []);

  useEffect(() => {
    if (isPending || !user || !isBuyer) return;

    const controller = new AbortController();
    let active = true;

    fetchCart(controller.signal)
      .then((cart) => {
        if (!active) return;
        setCartBadge({ userId: user.id, count: cart.summary.itemCount });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isPending, user, isBuyer, cartRefreshTick]);

  const cartCount =
    user && isBuyer && cartBadge?.userId === user.id ? cartBadge.count : 0;

  const profileUser = user
    ? {
        name: user.name,
        email: user.email,
        role: user.role,
        image: user.image ?? null,
      }
    : null;

  // `stacked` renders the mobile menu layout (vertical, full-width controls);
  // otherwise the inline desktop layout is used.
  const renderAuthControls = (stacked: boolean) => {
    if (profileUser) {
      return (
        <ProfileMenu
          user={profileUser}
          variant={stacked ? "stacked" : "dropdown"}
          onNavigate={stacked ? () => setOpen(false) : undefined}
        />
      );
    }

    return (
      <div
        className={
          stacked ? "flex flex-col gap-2" : "flex items-center gap-1.5"
        }
      >
        <Link
          href="/login"
          className={cn(
            buttonVariants({ variant: "ghost" }),
            "h-10 rounded-full px-4 font-semibold text-foreground/80 hover:bg-primary/10 hover:text-primary",
            stacked && "h-11 w-full justify-center"
          )}
        >
          Sign In
        </Link>
        <Link
          href="/signup"
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 rounded-full px-4 font-semibold shadow-pm-brand hover:bg-primary/90",
            stacked && "h-11 w-full justify-center"
          )}
        >
          Sign Up
        </Link>
      </div>
    );
  };

  return (
    <header className="pointer-events-none sticky top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <nav
        aria-label="Main"
        className="pointer-events-auto mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 rounded-full border border-border/70 bg-card/85 px-2.5 text-foreground shadow-pm-float backdrop-blur-xl supports-[backdrop-filter]:bg-card/75 sm:px-3.5"
      >
        <BrandLogo onClick={() => setOpen(false)} className="ml-0.5" />

        <div className="hidden flex-1 items-center justify-center xl:flex">
          <div className="flex items-center gap-0.5 rounded-full border border-border/60 bg-muted/55 p-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="inline-flex items-center rounded-full px-3.5 py-2 text-[0.8125rem] font-semibold whitespace-nowrap text-muted-foreground transition-all duration-200 hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <ThemeToggle />

          <Link
            href="/products"
            aria-label="Search products"
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon" }),
              ICON_BUTTON_CLASS,
              "hidden sm:inline-flex"
            )}
          >
            <Search
              aria-hidden="true"
              className="size-[1.15rem]"
              strokeWidth={2.1}
            />
          </Link>

          {showCartLink && (
            <Link
              href="/cart"
              aria-label={
                cartCount > 0
                  ? `Cart (${cartCount} ${cartCount === 1 ? "item" : "items"})`
                  : "Cart"
              }
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon" }),
                "relative",
                ICON_BUTTON_CLASS
              )}
            >
              <ShoppingCart
                aria-hidden="true"
                className="size-[1.15rem]"
                strokeWidth={2.1}
              />
              {cartCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded-full bg-primary px-1 text-[10px] leading-none font-bold text-primary-foreground tabular-nums ring-2 ring-card"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          <div
            aria-hidden="true"
            className="mx-1 hidden h-6 w-px bg-border/70 xl:block"
          />

          {/* Desktop profile menu / auth links — hidden below xl. */}
          <div className="hidden xl:flex">{renderAuthControls(false)}</div>

          <Button
            variant="ghost"
            size="icon"
            className={cn(ICON_BUTTON_CLASS, "xl:hidden")}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <X
                aria-hidden="true"
                className="size-[1.15rem]"
                strokeWidth={2.1}
              />
            ) : (
              <Menu
                aria-hidden="true"
                className="size-[1.15rem]"
                strokeWidth={2.1}
              />
            )}
          </Button>
        </div>
      </nav>

      {open && (
        <div
          id="mobile-menu"
          className="pointer-events-auto mx-auto mt-2 max-w-7xl xl:hidden"
        >
          <nav
            aria-label="Mobile"
            className="flex max-h-[calc(100dvh-6.5rem)] flex-col gap-1 overflow-y-auto rounded-3xl border border-border/70 bg-card/95 p-3 text-card-foreground shadow-pm-float backdrop-blur-xl"
          >
            <Link
              href="/products"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-foreground sm:hidden"
            >
              <Search
                aria-hidden="true"
                className="size-4 text-muted-foreground"
              />
              Search products
            </Link>

            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-2xl px-3.5 py-3 text-sm font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}

            {showCartLink && (
              <>
                <div
                  aria-hidden="true"
                  className="my-1 h-px bg-border/70"
                />
                <Link
                  href="/cart"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-sm font-semibold text-foreground/80 transition-colors hover:bg-muted hover:text-foreground"
                >
                  <span className="flex items-center gap-3">
                    <ShoppingCart
                      aria-hidden="true"
                      className="size-4 text-muted-foreground"
                    />
                    Cart
                  </span>
                  {cartCount > 0 && (
                    <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground tabular-nums">
                      {cartCount > 99 ? "99+" : cartCount}
                    </span>
                  )}
                </Link>
              </>
            )}

            <div
              className="mt-2 border-t border-border/70 pt-3"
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
