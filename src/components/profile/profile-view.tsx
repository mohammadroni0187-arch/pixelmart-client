"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BadgeCheck,
  ChartLine,
  Check,
  ClipboardList,
  FolderDown,
  Image as ImageIcon,
  LayoutDashboard,
  LoaderCircle,
  Mail,
  Package,
  Plus,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  Upload,
  UserCheck,
  UserRound,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { UserAvatar } from "@/components/ui/user-avatar";
import {
  authClient,
  authErrorMessage,
} from "@/lib/auth-client";
import {
  IMAGE_FILE_ACCEPT,
  parseImageUrl,
  uploadImageFile,
  validateImageFile,
} from "@/lib/images";
import {
  getDashboardPath,
  getRoleLabel,
  isDashboardRole,
} from "@/lib/dashboard";
import { cn } from "@/lib/utils";

const LOGIN_REDIRECT = `/login?redirect=${encodeURIComponent("/profile")}`;
const MIN_NAME_LENGTH = 2;
const MAX_NAME_LENGTH = 100;

const ROLE_BADGE_CLASSES: Record<string, string> = {
  buyer: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
  seller:
    "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  admin: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
};

interface Shortcut {
  label: string;
  href: string;
  icon: LucideIcon;
}

function getRoleShortcuts(role: unknown): Shortcut[] {
  if (role === "buyer") {
    return [
      { label: "My orders", href: "/buyer/orders", icon: ReceiptText },
      { label: "Downloads", href: "/buyer/downloads", icon: FolderDown },
      { label: "My cart", href: "/buyer/cart", icon: ShoppingCart },
    ];
  }
  if (role === "seller") {
    return [
      { label: "My products", href: "/seller/products", icon: Package },
      { label: "Add product", href: "/seller/products/new", icon: Plus },
      { label: "Sales & earnings", href: "/seller/sales", icon: ChartLine },
    ];
  }
  if (role === "admin") {
    return [
      {
        label: "Pending products",
        href: "/admin/products",
        icon: ClipboardList,
      },
      {
        label: "Seller applications",
        href: "/admin/seller-applications",
        icon: UserCheck,
      },
    ];
  }
  return [];
}

function ProfileSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading profile"
      className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8"
    >
      <div className="max-w-2xl space-y-3">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <Skeleton className="h-96 w-full rounded-2xl" />
        <div className="space-y-6">
          <Skeleton className="h-52 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

export function ProfileView() {
  const router = useRouter();
  const { data: session, isPending, refetch } = authClient.useSession();

  const [nameDraft, setNameDraft] = useState<{
    userId: string;
    value: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const [photoDraft, setPhotoDraft] = useState<{
    userId: string;
    value: string;
  } | null>(null);
  const [photoSaving, setPhotoSaving] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoSuccess, setPhotoSuccess] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const user = session?.user;
  const signedIn = user != null;

  useEffect(() => {
    if (!isPending && !signedIn) {
      router.replace(LOGIN_REDIRECT);
    }
  }, [isPending, signedIn, router]);

  const nameValue =
    user && nameDraft?.userId === user.id ? nameDraft.value : (user?.name ?? "");
  const trimmedName = nameValue.trim();
  const nameChanged = user != null && trimmedName !== user.name;
  const nameValid =
    trimmedName.length >= MIN_NAME_LENGTH &&
    trimmedName.length <= MAX_NAME_LENGTH;

  const currentImage = user?.image ?? null;
  const photoValue =
    user && photoDraft?.userId === user.id
      ? photoDraft.value
      : (currentImage ?? "");
  const parsedPhoto = parseImageUrl(photoValue);
  const photoPreview = parsedPhoto.ok ? parsedPhoto.value : null;
  const photoChanged =
    user != null && parsedPhoto.ok && parsedPhoto.value !== currentImage;
  const photoBusy = photoSaving || photoUploading;

  const handleSaveName = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || saving) return;

    setSaveError(null);
    setSaveSuccess(null);

    if (!nameValid) {
      setSaveError(
        `Your display name must be between ${MIN_NAME_LENGTH} and ${MAX_NAME_LENGTH} characters.`
      );
      return;
    }

    if (!nameChanged) {
      setSaveError("Enter a different name to save changes.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({ name: trimmedName });
      if (error) {
        setSaveError(
          authErrorMessage(
            error,
            "Could not update your profile. Please try again."
          )
        );
        return;
      }

      await refetch();
      setNameDraft(null);
      setSaveSuccess("Your display name has been updated.");
      router.refresh();
    } catch {
      setSaveError(
        "Could not reach PixelMart. Make sure the server is running and try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so re-selecting the same file still fires `change`.
    event.target.value = "";
    if (!file || !user || photoBusy) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setPhotoError(fileError);
      return;
    }

    setPhotoUploading(true);
    setPhotoError(null);
    setPhotoSuccess(null);
    try {
      const uploadedUrl = await uploadImageFile(file, "avatar");
      setPhotoDraft({ userId: user.id, value: uploadedUrl });
    } catch (cause) {
      setPhotoError(
        cause instanceof Error && cause.message
          ? cause.message
          : "Could not upload the image. Please try again."
      );
    } finally {
      setPhotoUploading(false);
    }
  };

  const handleSavePhoto = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user || photoBusy) return;

    setPhotoError(null);
    setPhotoSuccess(null);

    if (!parsedPhoto.ok) {
      setPhotoError(parsedPhoto.message);
      return;
    }

    if (!photoChanged) {
      setPhotoError("Enter a new photo URL or upload an image to save changes.");
      return;
    }

    setPhotoSaving(true);
    try {
      const { error } = await authClient.updateUser({
        image: parsedPhoto.value,
      });
      if (error) {
        setPhotoError(
          authErrorMessage(
            error,
            "Could not update your profile photo. Please try again."
          )
        );
        return;
      }

      await refetch();
      setPhotoDraft(null);
      setPhotoSuccess(
        parsedPhoto.value
          ? "Your profile photo has been updated."
          : "Your profile photo has been removed."
      );
      router.refresh();
    } catch {
      setPhotoError(
        "Could not reach PixelMart. Make sure the server is running and try again."
      );
    } finally {
      setPhotoSaving(false);
    }
  };

  if (isPending || !signedIn || !user) {
    return <ProfileSkeleton />;
  }

  const roleLabel = getRoleLabel(user.role);
  const roleBadgeClass =
    ROLE_BADGE_CLASSES[user.role] ?? "border-border bg-muted text-muted-foreground";
  const hasDashboard = isDashboardRole(user.role);
  const dashboardPath = getDashboardPath(user.role);
  const shortcuts = getRoleShortcuts(user.role);
  const accountActive = !user.isBlocked;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-2xl">
        <p className="text-xs font-semibold tracking-[0.18em] text-muted-foreground uppercase">
          Account
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
          My Profile
        </h1>
        <p className="mt-2.5 text-muted-foreground">
          View your PixelMart account details, update your profile photo and
          display name, and jump to your role&apos;s dashboard.
        </p>
      </header>

      <div className="mt-8 grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <section
          aria-labelledby="profile-summary-heading"
          className="rounded-2xl border bg-card p-6 shadow-xs"
        >
          <div className="flex items-center gap-4">
            <UserAvatar
              name={user.name}
              image={user.image}
              decorative
              className="size-16 text-xl"
            />
            <div className="min-w-0 space-y-1.5">
              <h2
                id="profile-summary-heading"
                className="truncate text-xl font-semibold tracking-tight"
              >
                {user.name}
              </h2>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={roleBadgeClass}>
                  {roleLabel}
                </Badge>
                <Badge
                  variant="outline"
                  className={
                    accountActive
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "border-destructive/30 bg-destructive/10 text-destructive"
                  }
                >
                  {accountActive ? "Active" : "Blocked"}
                </Badge>
              </div>
            </div>
          </div>

          <dl className="mt-6 space-y-4 border-t pt-5 text-sm">
            <div className="flex items-start justify-between gap-4">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <Mail aria-hidden="true" className="size-4 shrink-0" />
                Email
              </dt>
              <dd className="min-w-0 text-right font-medium break-all">
                {user.email}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
                Account role
              </dt>
              <dd className="font-medium">{roleLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <BadgeCheck aria-hidden="true" className="size-4 shrink-0" />
                Account status
              </dt>
              <dd className="font-medium">
                {accountActive ? "Active" : "Blocked"}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <UserRound aria-hidden="true" className="size-4 shrink-0" />
                User ID
              </dt>
              <dd className="min-w-0 text-right font-mono text-xs break-all text-muted-foreground">
                {user.id}
              </dd>
            </div>
          </dl>

          <p className="mt-5 rounded-xl border bg-muted/30 p-3 text-xs leading-5 text-muted-foreground">
            These details come straight from your signed-in Better Auth session.
            Role changes are handled by PixelMart admins.
          </p>
        </section>

        <div className="space-y-6">
          <section
            aria-labelledby="profile-photo-heading"
            className="rounded-2xl border bg-card p-6 shadow-xs"
          >
            <h2
              id="profile-photo-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Profile photo
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Shown in the navbar, on this page and across your dashboard. Paste
              a direct image URL or upload a new image, then save.
            </p>

            <form
              className="mt-5 space-y-4"
              onSubmit={(event) => void handleSavePhoto(event)}
              noValidate
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <UserAvatar
                  name={user.name}
                  image={photoPreview}
                  decorative
                  className="size-20 text-2xl"
                />
                <div className="min-w-0 flex-1 space-y-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="profile-photo-url"
                      className="text-sm font-medium"
                    >
                      Image URL
                    </label>
                    <div className="relative">
                      <ImageIcon
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                      />
                      <Input
                        id="profile-photo-url"
                        name="image"
                        type="url"
                        inputMode="url"
                        autoComplete="photo"
                        value={photoValue}
                        disabled={photoBusy}
                        className="pl-9"
                        placeholder="https://example.com/photo.jpg"
                        onChange={(event) => {
                          if (!user) return;
                          setPhotoDraft({
                            userId: user.id,
                            value: event.target.value,
                          });
                          if (photoError) setPhotoError(null);
                          if (photoSuccess) setPhotoSuccess(null);
                        }}
                        aria-invalid={
                          !parsedPhoto.ok || photoError ? true : undefined
                        }
                        aria-describedby={
                          photoError
                            ? "profile-photo-error"
                            : !parsedPhoto.ok
                              ? "profile-photo-url-hint"
                              : "profile-photo-help"
                        }
                      />
                    </div>
                    {!parsedPhoto.ok ? (
                      <p
                        id="profile-photo-url-hint"
                        className="text-xs text-destructive"
                      >
                        {parsedPhoto.message}
                      </p>
                    ) : (
                      <p
                        id="profile-photo-help"
                        className="text-xs text-muted-foreground"
                      >
                        JPG, PNG, WEBP or GIF, max 5 MB. Leave blank and save to
                        remove your photo.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={photoBusy}
                      onClick={() => photoInputRef.current?.click()}
                    >
                      {photoUploading ? (
                        <LoaderCircle
                          aria-hidden="true"
                          className="animate-spin"
                        />
                      ) : (
                        <Upload aria-hidden="true" />
                      )}
                      {photoUploading ? "Uploading…" : "Upload image"}
                    </Button>
                    {(photoValue.trim() !== "" || currentImage !== null) && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={photoBusy}
                        onClick={() => {
                          if (!user) return;
                          setPhotoDraft({ userId: user.id, value: "" });
                          if (photoError) setPhotoError(null);
                          if (photoSuccess) setPhotoSuccess(null);
                        }}
                      >
                        <X aria-hidden="true" />
                        {currentImage !== null && photoValue.trim() !== ""
                          ? "Remove photo"
                          : "Clear"}
                      </Button>
                    )}
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept={IMAGE_FILE_ACCEPT}
                      className="hidden"
                      tabIndex={-1}
                      aria-hidden="true"
                      onChange={(event) => void handlePhotoUpload(event)}
                    />
                  </div>
                </div>
              </div>

              {photoError && (
                <p
                  id="profile-photo-error"
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                  {photoError}
                </p>
              )}

              {photoSuccess && (
                <p
                  role="status"
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
                >
                  {photoSuccess}
                </p>
              )}

              <Button
                type="submit"
                disabled={photoBusy || !parsedPhoto.ok || !photoChanged}
              >
                {photoSaving ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="animate-spin"
                  />
                ) : (
                  <Check aria-hidden="true" />
                )}
                {photoSaving ? "Saving…" : "Save photo"}
              </Button>
            </form>
          </section>

          <section
            aria-labelledby="profile-edit-heading"
            className="rounded-2xl border bg-card p-6 shadow-xs"
          >
            <h2
              id="profile-edit-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Display name
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              This name appears in the navbar, your dashboard and on orders you
              place.
            </p>

            <form className="mt-5 space-y-3" onSubmit={handleSaveName} noValidate>
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-name"
                  className="text-sm font-medium"
                >
                  Display name
                </label>
                <Input
                  id="profile-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={nameValue}
                  disabled={saving}
                  maxLength={MAX_NAME_LENGTH}
                  onChange={(event) => {
                    if (!user) return;
                    setNameDraft({
                      userId: user.id,
                      value: event.target.value,
                    });
                    if (saveError) setSaveError(null);
                    if (saveSuccess) setSaveSuccess(null);
                  }}
                  placeholder="Your display name"
                  aria-invalid={saveError ? true : undefined}
                  aria-describedby={
                    saveError
                      ? "profile-name-error"
                      : "profile-name-help"
                  }
                />
                <p
                  id="profile-name-help"
                  className="text-xs text-muted-foreground"
                >
                  {MIN_NAME_LENGTH}–{MAX_NAME_LENGTH} characters.
                </p>
              </div>

              {saveError && (
                <p
                  id="profile-name-error"
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
                >
                  {saveError}
                </p>
              )}

              {saveSuccess && (
                <p
                  role="status"
                  className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-300"
                >
                  {saveSuccess}
                </p>
              )}

              <Button
                type="submit"
                disabled={saving || !nameChanged || !nameValid}
              >
                {saving ? (
                  <LoaderCircle
                    aria-hidden="true"
                    className="animate-spin"
                  />
                ) : (
                  <Check aria-hidden="true" />
                )}
                {saving ? "Saving…" : "Save changes"}
              </Button>
            </form>
          </section>

          <section
            aria-labelledby="profile-dashboard-heading"
            className="rounded-2xl border bg-card p-6 shadow-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="profile-dashboard-heading"
                  className="text-lg font-semibold tracking-tight"
                >
                  Your dashboard
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {hasDashboard
                    ? `You have access to the ${roleLabel} Dashboard.`
                    : "Your account does not have a dashboard yet."}
                </p>
              </div>
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground ring-1 ring-border">
                <LayoutDashboard aria-hidden="true" className="size-5" />
              </span>
            </div>

            {hasDashboard && (
              <Link
                href={dashboardPath}
                className={buttonVariants({
                  variant: "default",
                  className: "mt-5 w-full sm:w-auto",
                })}
              >
                Open {roleLabel} Dashboard
                <ArrowRight aria-hidden="true" />
              </Link>
            )}

            {shortcuts.length > 0 && (
              <div className="mt-5 border-t pt-4">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Quick links
                </p>
                <ul className="mt-2 space-y-1">
                  {shortcuts.map((shortcut) => {
                    const Icon = shortcut.icon;
                    return (
                      <li key={shortcut.href}>
                        <Link
                          href={shortcut.href}
                          className={cn(
                            "flex items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <Icon aria-hidden="true" className="size-4" />
                            {shortcut.label}
                          </span>
                          <ArrowRight
                            aria-hidden="true"
                            className="size-3.5"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
