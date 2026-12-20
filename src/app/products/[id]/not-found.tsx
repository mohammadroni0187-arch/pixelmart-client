import Link from "next/link";
import { ArrowLeft, FolderOpen } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border bg-muted/20 px-6 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <FolderOpen aria-hidden="true" className="size-6" />
        </span>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Product not found
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This product doesn&apos;t exist or isn&apos;t currently available.
          </p>
        </div>
        <div className="mt-2 flex flex-wrap justify-center gap-3">
          <Link
            href="/products"
            className={buttonVariants({ variant: "default" })}
          >
            <ArrowLeft aria-hidden="true" />
            Browse products
          </Link>
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
