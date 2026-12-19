"use client";

import Link from "next/link";
import { ShoppingBag, Search, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

const Navber = () => {
  return (
   <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur">
<nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
<Link href="/" className="flex items-center gap-2">
<span className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
<ShoppingBag className="size-5" />
</span>
<span className="text-xl font-bold tracking-tight">PixelMart</span>
</Link>

    <div className="hidden items-center gap-8 md:flex">
      <Link href="/" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        Home
      </Link>
      <Link href="#products" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        Explore Products
      </Link>
      <Link href="#categories" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        Categories
      </Link>
      <Link href="#seller" className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
        Become a Seller
      </Link>
    </div>

    <div className="flex items-center gap-2">
      <Link href="#products">
  <Button variant="ghost" size="icon" aria-label="Search products">
    <Search className="size-5" />
  </Button>
</Link>

      <Link href="/login">
        <Button variant="outline" size="sm">Sign In</Button>
      </Link>

      <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
        <Menu className="size-5" />
      </Button>
    </div>
  </nav>
</header>
  );
};

export default Navber;