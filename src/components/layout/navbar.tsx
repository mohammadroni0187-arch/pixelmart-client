"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, ShoppingCart, X } from "lucide-react";

import { ProfileMenu } from "@/components/layout/profile-menu";
import { authClient } from "@/lib/auth-client";
import { fetchCart } from "@/lib/cart";
import { isAbortError } from "@/lib/products";
import { Button, buttonVariants } from "@/components/ui/button";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/products" },
  { label: "Categories", href: "/#categories" },
  { label: "Become a Seller", href: "/become-a-seller" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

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

    const stackClass = stacked ? "flex flex-col gap-2" : "flex items-center gap-2";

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

        <div className="hidden items-center gap-4 md:flex lg:gap-7">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="whitespace-nowrap text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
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
              aria-label={
                cartCount > 0 ? `Cart (${cartCount} items)` : "Cart"
              }
              className={buttonVariants({
                variant: "ghost",
                size: "icon",
                className: "relative",
              })}
            >
              <ShoppingCart className="size-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 flex min-w-4.5 h-4.5 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground tabular-nums"
                >
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>
          )}

          {/* Desktop profile menu / auth links — hidden below md. */}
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
                className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground tabular-nums">
                    {cartCount}
                  </span>
                )}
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
