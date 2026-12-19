import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import React from 'react';

const Footer = () => {
  return (
   <footer className="border-t bg-muted/30">
<div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
<div className="space-y-3">
<Link href="/" className="flex items-center gap-2">
<ShoppingBag className="size-5" />
<span className="text-lg font-bold">PixelMart</span>
</Link>
<p className="max-w-xs text-sm text-muted-foreground">
Discover and purchase quality digital products from independent creators.
</p>
</div>

    <div>
      <h3 className="mb-3 font-semibold">Marketplace</h3>
      <ul className="space-y-2 text-sm text-muted-foreground">
        <li><Link href="#products" className="hover:text-foreground">Explore Products</Link></li>
        <li><Link href="#categories" className="hover:text-foreground">Categories</Link></li>
      </ul>
    </div>

    <div>
      <h3 className="mb-3 font-semibold">For Creators</h3>
      <ul className="space-y-2 text-sm text-muted-foreground">
        <li><Link href="#seller" className="hover:text-foreground">Become a Seller</Link></li>
      </ul>
    </div>

    <div>
      <h3 className="mb-3 font-semibold">Account</h3>
      <ul className="space-y-2 text-sm text-muted-foreground">
        <li><Link href="/login" className="hover:text-foreground">Sign In</Link></li>
      </ul>
    </div>
  </div>

  <div className="border-t py-5 text-center text-sm text-muted-foreground">
    © {new Date().getFullYear()} PixelMart. All rights reserved.
  </div>
</footer>
  );
};

export default Footer;