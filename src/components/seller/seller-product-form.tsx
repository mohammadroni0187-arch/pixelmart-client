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
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  FileText,
  Image as ImageIcon,
  Info,
  LoaderCircle,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { ProductImage } from "@/components/products/product-image";
import { SellerErrorPanel } from "@/components/seller/seller-shell";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { authClient } from "@/lib/auth-client";
import {
  IMAGE_FILE_ACCEPT,
  parseImageUrl,
  uploadImageFile,
  validateImageFile,
} from "@/lib/images";
import { isAbortError } from "@/lib/products";
import {
  createSellerProduct,
  fetchSellerProduct,
  SellerAuthError,
  SellerNotFoundError,
  updateSellerProduct,
  uploadSellerProductFile,
  type SellerProduct,
  type SellerProductInput,
} from "@/lib/seller";
import { cn } from "@/lib/utils";

type ProductFormProps =
  | { mode: "create" }
  | { mode: "edit"; productId: string };

type FieldName =
  | "title"
  | "description"
  | "category"
  | "price"
  | "discountPrice"
  | "tags"
  | "image"
  | "file"
  | "fileType"
  | "fileSize"
  | "previewImages";
type FieldErrors = Partial<Record<FieldName, string>>;

type UploadState =
  | { status: "idle" }
  | { status: "uploading"; fileName: string; progress: number }
  | { status: "success"; fileName: string; size: number; uploadId: string }
  | { status: "error"; fileName: string; message: string };

type EditLoadState =
  | { key: string; status: "success"; product: SellerProduct }
  | { key: string; status: "not_found" }
  | { key: string; status: "error"; error: string };

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const ALLOWED_EXTENSIONS = /\.(zip|pdf|png|jpe?g|webp)$/i;
const ALLOWED_MIME_TYPES = new Set([
  "application/zip",
  "application/x-zip-compressed",
  "application/pdf",
  "image/png",
  "image/jpeg",
  "image/webp",
]);
const ACCEPT_ATTRIBUTE =
  ".zip,.pdf,.png,.jpg,.jpeg,.webp,application/zip,application/x-zip-compressed,application/pdf,image/png,image/jpeg,image/webp";

const CATEGORY_SUGGESTIONS = [
  "Templates",
  "UI Kits",
  "Graphics",
  "Icons",
  "Fonts",
  "eBooks",
  "Courses",
  "Audio",
  "Code & Scripts",
  "Marketing",
] as const;

const FIELD_LABEL_CLASS = "text-sm font-medium text-foreground";
const FIELD_ERROR_CLASS = "text-xs text-destructive";
const FIELD_HINT_CLASS = "text-xs text-muted-foreground";

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 KB";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function validateProductFile(file: File): string | null {
  if (!ALLOWED_EXTENSIONS.test(file.name)) {
    return "Unsupported file type. Allowed: ZIP, PDF, PNG, JPG, WEBP.";
  }
  if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
    return "Unsupported file type. Allowed: ZIP, PDF, PNG, JPG, WEBP.";
  }
  if (file.size <= 0) {
    return "The selected file is empty.";
  }
  if (file.size > MAX_FILE_BYTES) {
    return "File is too large. Maximum allowed size is 50 MB.";
  }
  return null;
}

function parseTags(raw: string): { tags: string[]; error?: string } {
  const parts = raw
    .split(",")
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length > 0);
  const unique = Array.from(new Set(parts));

  if (unique.length > 10) {
    return { tags: unique, error: "Use at most 10 tags." };
  }
  if (unique.some((tag) => tag.length < 2 || tag.length > 30)) {
    return {
      tags: unique,
      error: "Each tag must be between 2 and 30 characters.",
    };
  }
  return { tags: unique };
}

function FormSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading product" className="space-y-6">
      <Skeleton className="h-5 w-36" />
      <div className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-32 w-full" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
          <Skeleton className="h-10 w-full" />
        </div>
        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  );
}

export function SellerProductForm(props: ProductFormProps) {
  const isEdit = props.mode === "edit";
  const productId = isEdit ? props.productId : null;
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const user = session?.user;

  const loginRedirect = `/login?redirect=${encodeURIComponent(
    isEdit && productId
      ? `/seller/products/${encodeURIComponent(productId)}/edit`
      : "/seller/products/new"
  )}`;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [priceInput, setPriceInput] = useState("");
  const [discountInput, setDiscountInput] = useState("");
  const [fileTypeInput, setFileTypeInput] = useState("");
  const [fileSizeInput, setFileSizeInput] = useState("");
  const [previewInput, setPreviewInput] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageUploading, setImageUploading] = useState(false);
  const imageInputRef = useRef<HTMLInputElement | null>(null);

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [editAttempt, setEditAttempt] = useState(0);
  const [editResult, setEditResult] = useState<EditLoadState | null>(null);
  const editKey =
    isEdit && user && productId ? `${user.id}::${productId}::${editAttempt}` : null;

  const [uploadState, setUploadState] = useState<UploadState>({ status: "idle" });
  const [canRetryUpload, setCanRetryUpload] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const uploadAbortRef = useRef<AbortController | null>(null);
  const uploadRequestRef = useRef(0);
  const lastFileRef = useRef<File | null>(null);

  // Cancel any in-flight upload when leaving the page.
  useEffect(() => {
    return () => {
      uploadAbortRef.current?.abort();
    };
  }, []);

  // Load the product when editing.
  useEffect(() => {
    if (!isEdit || !productId || !user || !editKey) return;

    const controller = new AbortController();
    let active = true;

    fetchSellerProduct(productId, controller.signal)
      .then((product) => {
        if (!active) return;
        setTitle(product.title);
        setDescription(product.description);
        setCategory(product.category);
        setPriceInput(String(product.price));
        setDiscountInput(
          product.discountPrice != null ? String(product.discountPrice) : ""
        );
        setFileTypeInput(product.fileType ?? "");
        setFileSizeInput(product.fileSize ?? "");
        setPreviewInput((product.previewImages ?? []).join("\n"));
        setTagsInput(product.tags.join(", "));
        setImageUrl(product.image ?? "");
        setEditResult({ key: editKey, status: "success", product });
      })
      .catch((cause: unknown) => {
        if (!active || isAbortError(cause)) return;
        if (cause instanceof SellerAuthError) {
          router.replace(loginRedirect);
          return;
        }
        if (cause instanceof SellerNotFoundError) {
          setEditResult({ key: editKey, status: "not_found" });
          return;
        }
        setEditResult({
          key: editKey,
          status: "error",
          error:
            cause instanceof Error
              ? cause.message
              : "Could not load this product.",
        });
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [isEdit, productId, user, editKey, router, loginRedirect]);

  const startUpload = async (file: File) => {
    const validationError = validateProductFile(file);
    if (validationError) {
      lastFileRef.current = null;
      setCanRetryUpload(false);
      setUploadState({
        status: "error",
        fileName: file.name,
        message: validationError,
      });
      setFieldErrors((previous) => ({ ...previous, file: validationError }));
      return;
    }

    // Invalidate any previous upload request/result.
    uploadAbortRef.current?.abort();
    const controller = new AbortController();
    uploadAbortRef.current = controller;
    const requestId = uploadRequestRef.current + 1;
    uploadRequestRef.current = requestId;

    lastFileRef.current = file;
    setCanRetryUpload(true);
    setFormError(null);
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next.file;
      return next;
    });
    setUploadState({ status: "uploading", fileName: file.name, progress: 0 });

    const toastId = toast.loading(`Uploading ${file.name}…`);

    try {
      const result = await uploadSellerProductFile(file, {
        signal: controller.signal,
        onProgress: (percent) => {
          if (uploadRequestRef.current !== requestId) return;
          setUploadState({
            status: "uploading",
            fileName: file.name,
            progress: percent,
          });
          toast.loading(`Uploading ${file.name}… ${percent}%`, {
            id: toastId,
          });
        },
      });

      if (uploadRequestRef.current !== requestId) {
        toast.dismiss(toastId);
        return;
      }

      setUploadState({
        status: "success",
        fileName: result.fileName,
        size: result.size,
        uploadId: result.uploadId,
      });
      // Pre-fill the display file type / size from the real upload so the
      // required fields always match the file that was actually chosen.
      const nameParts = result.fileName.split(".");
      const extension =
        nameParts.length > 1 ? nameParts[nameParts.length - 1].toLowerCase() : "";
      if (extension) setFileTypeInput(extension);
      setFileSizeInput(formatFileSize(result.size));
      toast.success(`File uploaded — ${result.fileName}`, { id: toastId });
    } catch (cause) {
      if (uploadRequestRef.current !== requestId) {
        toast.dismiss(toastId);
        return;
      }
      if (isAbortError(cause)) {
        toast.dismiss(toastId);
        return;
      }

      if (cause instanceof SellerAuthError) {
        toast.error(cause.message, { id: toastId });
        router.replace(loginRedirect);
        return;
      }

      const message =
        cause instanceof Error
          ? cause.message
          : "Upload failed. Please try again.";
      setUploadState({ status: "error", fileName: file.name, message });
      toast.error(message, { id: toastId });
    }
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset the input so picking the same file again re-triggers change.
    event.target.value = "";
    if (!file) return;
    void startUpload(file);
  };

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so re-selecting the same file still fires `change`.
    event.target.value = "";
    if (!file || imageUploading) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setFieldErrors((previous) => ({ ...previous, image: fileError }));
      return;
    }

    setImageUploading(true);
    setFieldErrors((previous) => {
      const next = { ...previous };
      delete next.image;
      return next;
    });
    const toastId = toast.loading("Uploading thumbnail…");
    try {
      const uploadedUrl = await uploadImageFile(file, "thumbnail");
      setImageUrl(uploadedUrl);
      toast.success("Thumbnail uploaded", { id: toastId });
    } catch (cause) {
      const message =
        cause instanceof Error && cause.message
          ? cause.message
          : "Could not upload the thumbnail. Please try again.";
      toast.error(message, { id: toastId });
      setFieldErrors((previous) => ({
        ...previous,
        image: message,
      }));
    } finally {
      setImageUploading(false);
    }
  };

  const validateForm = ():
    | { ok: true; data: SellerProductInput }
    | { ok: false; errors: FieldErrors } => {
    const errors: FieldErrors = {};

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 3 || trimmedTitle.length > 100) {
      errors.title = "Title must be between 3 and 100 characters.";
    }

    const trimmedDescription = description.trim();
    if (
      trimmedDescription.length < 20 ||
      trimmedDescription.length > 3000
    ) {
      errors.description = "Description must be between 20 and 3000 characters.";
    }

    const trimmedCategory = category.trim();
    if (trimmedCategory.length < 2 || trimmedCategory.length > 50) {
      errors.category = "Category must be between 2 and 50 characters.";
    }

    const price = Number(priceInput);
    const priceValid =
      priceInput.trim() !== "" && Number.isFinite(price) && price >= 0.01 && price <= 10000;
    if (!priceValid) {
      errors.price = "Enter a price between $0.01 and $10,000.";
    }

    // Optional discount price — mirrors validateDiscountPrice on the server:
    // a real price strictly below the regular price (or empty to clear it).
    const trimmedDiscount = discountInput.trim();
    let discountValue: number | null = null;
    if (trimmedDiscount !== "") {
      const parsedDiscount = Number(trimmedDiscount);
      if (
        !Number.isFinite(parsedDiscount) ||
        parsedDiscount < 0.01 ||
        parsedDiscount > 10000
      ) {
        errors.discountPrice = "Enter a discount price between $0.01 and $10,000.";
      } else {
        const roundedDiscount = Math.round(parsedDiscount * 100) / 100;
        if (priceValid && roundedDiscount >= price) {
          errors.discountPrice = "Discount price must be lower than the regular price.";
        } else {
          discountValue = roundedDiscount;
        }
      }
    }

    // File type / size — required for new products (auto-filled from the
    // upload), optional when editing an existing listing.
    const trimmedFileType = fileTypeInput.trim().toLowerCase();
    if (!isEdit && trimmedFileType === "") {
      errors.fileType = "Enter the file type (e.g. zip or pdf).";
    } else if (trimmedFileType.length > 20) {
      errors.fileType = "File type must be 20 characters or fewer.";
    }

    const trimmedFileSize = fileSizeInput.trim();
    if (!isEdit && trimmedFileSize === "") {
      errors.fileSize = "Enter the file size (e.g. 12.4 MB).";
    } else if (trimmedFileSize.length > 30) {
      errors.fileSize = "File size must be 30 characters or fewer.";
    }

    // Optional preview gallery — one public image URL per line, max 6.
    const previewLines = previewInput
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    const previewUrls: string[] = [];
    if (previewLines.length > 6) {
      errors.previewImages = "Provide at most 6 preview images.";
    } else {
      for (const line of previewLines) {
        const parsedPreview = parseImageUrl(line);
        if (!parsedPreview.ok) {
          errors.previewImages = parsedPreview.message;
          break;
        }
        if (parsedPreview.value) previewUrls.push(parsedPreview.value);
      }
    }

    const parsedTags = parseTags(tagsInput);
    if (parsedTags.error) {
      errors.tags = parsedTags.error;
    }

    const parsedImage = parseImageUrl(imageUrl);
    if (!parsedImage.ok) {
      errors.image = parsedImage.message;
    } else if (imageUploading) {
      errors.image = "Wait for the thumbnail upload to finish before submitting.";
    }

    if (!isEdit) {
      if (uploadState.status === "idle") {
        errors.file = "Choose a product file to upload.";
      } else if (uploadState.status === "uploading") {
        errors.file = "Wait for the file upload to finish before submitting.";
      } else if (uploadState.status === "error") {
        errors.file =
          "The file upload failed. Retry the upload before submitting.";
      }
    }

    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }

    return {
      ok: true,
      data: {
        title: trimmedTitle,
        description: trimmedDescription,
        category: trimmedCategory,
        price: Math.round(price * 100) / 100,
        tags: parsedTags.tags,
        image: parsedImage.ok ? parsedImage.value : null,
        // Edits always send the four optional fields so blanking one clears
        // it server-side; new products only send the ones actually filled in.
        ...(isEdit
          ? {
              discountPrice: discountValue,
              fileType: trimmedFileType,
              fileSize: trimmedFileSize,
              previewImages: previewUrls,
            }
          : {
              ...(discountValue !== null ? { discountPrice: discountValue } : {}),
              ...(trimmedFileType !== "" ? { fileType: trimmedFileType } : {}),
              ...(trimmedFileSize !== "" ? { fileSize: trimmedFileSize } : {}),
              ...(previewUrls.length > 0 ? { previewImages: previewUrls } : {}),
            }),
      },
    };
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || imageUploading) return;

    setFormError(null);
    const validation = validateForm();

    if (!validation.ok) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    const toastId = toast.loading(
      isEdit ? "Saving your changes…" : "Submitting your product for review…"
    );

    try {
      let successMessage: string;

      if (isEdit) {
        if (!productId) {
          throw new Error("This product could not be identified.");
        }
        const result = await updateSellerProduct(productId, validation.data);
        successMessage = result.message;
      } else {
        // Product creation requires a successful Cloudinary upload first.
        if (uploadState.status !== "success") {
          setFieldErrors({
            file: "Upload your product file before submitting.",
          });
          toast.dismiss(toastId);
          return;
        }
        const result = await createSellerProduct({
          ...validation.data,
          uploadId: uploadState.uploadId,
        });
        successMessage = result.message;
      }

      toast.success(successMessage, { id: toastId });
      router.push("/seller/products");
      router.refresh();
    } catch (cause) {
      const errorMessage =
        cause instanceof Error
          ? cause.message
          : "Something went wrong. Please try again.";
      toast.error(errorMessage, { id: toastId });
      if (cause instanceof SellerAuthError) {
        router.replace(loginRedirect);
        return;
      }
      if (cause instanceof SellerNotFoundError) {
        setFormError("This product no longer exists. It may have been deleted.");
        return;
      }
      setFormError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Edit mode loading / error gates -------------------------------------
  if (isEdit) {
    const loading =
      !editKey || editResult === null || editResult.key !== editKey;

    if (!loading && editResult?.status === "not_found") {
      return (
        <div className="mx-auto max-w-2xl rounded-2xl border bg-muted/20 px-6 py-16 text-center">
          <ShieldAlert
            aria-hidden="true"
            className="mx-auto size-8 text-muted-foreground"
          />
          <h2 className="mt-4 text-xl font-semibold">Product not found</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            This product does not exist or does not belong to your seller
            account.
          </p>
          <Link
            href="/seller/products"
            className={buttonVariants({ variant: "default", className: "mt-5" })}
          >
            Back to my products
          </Link>
        </div>
      );
    }

    if (!loading && editResult?.status === "error") {
      return (
        <SellerErrorPanel
          title="Couldn't load this product"
          message={editResult.error}
          onRetry={() => setEditAttempt((value) => value + 1)}
        />
      );
    }

    if (loading || editResult?.status !== "success") {
      return <FormSkeleton />;
    }
  }

  const editProduct =
    isEdit && editResult?.status === "success" ? editResult.product : null;
  const uploadInProgress = !isEdit && uploadState.status === "uploading";
  const parsedImage = parseImageUrl(imageUrl);
  const previewImage = parsedImage.ok ? parsedImage.value : null;
  const thumbnailBusy = imageUploading || submitting;

  return (
    <div className="space-y-6">
      <Link
        href="/seller/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to my products
      </Link>

      <header className="max-w-2xl">
        <h2 className="text-2xl font-semibold tracking-tight">
          {isEdit ? "Edit product" : "Add new product"}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {isEdit
            ? "Update your listing details. Edits to an approved or rejected product are re-submitted for admin review before going live."
            : "Describe your digital product, upload the real file buyers will receive, and submit it for admin review."}
        </p>
      </header>

      {editProduct?.status === "rejected" && editProduct.rejectionReason && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          <XCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <div>
            <p className="font-medium">This product was rejected</p>
            <p className="mt-0.5 text-xs leading-5">
              {editProduct.rejectionReason}
            </p>
          </div>
        </div>
      )}

      {editProduct?.status === "approved" && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">
          <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
          <p className="text-xs leading-5 text-muted-foreground">
            Saving changes to an approved product sets it back to{" "}
            <span className="font-medium text-foreground">Pending review</span>{" "}
            until an admin re-approves it.
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr] lg:items-start"
      >
        {/* Left column: product details */}
        <section className="rounded-2xl border bg-card p-6 shadow-xs">
          <h3 className="text-lg font-semibold">Product details</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            These details appear on the public product page once approved.
          </p>

          <div className="mt-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor="seller-product-title" className={FIELD_LABEL_CLASS}>
                Product title
              </label>
              <Input
                id="seller-product-title"
                name="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. React Admin Dashboard Template"
                maxLength={100}
                aria-invalid={Boolean(fieldErrors.title)}
                aria-describedby={
                  fieldErrors.title ? "seller-product-title-error" : "seller-product-title-hint"
                }
                className="h-10"
              />
              {fieldErrors.title ? (
                <p id="seller-product-title-error" role="alert" className={FIELD_ERROR_CLASS}>
                  {fieldErrors.title}
                </p>
              ) : (
                <p id="seller-product-title-hint" className={FIELD_HINT_CLASS}>
                  3–100 characters.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <label
                  htmlFor="seller-product-description"
                  className={FIELD_LABEL_CLASS}
                >
                  Description
                </label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {description.trim().length}/3000
                </span>
              </div>
              <Textarea
                id="seller-product-description"
                name="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Explain what the product includes, who it is for and what buyers receive."
                rows={7}
                maxLength={3000}
                aria-invalid={Boolean(fieldErrors.description)}
                aria-describedby={
                  fieldErrors.description
                    ? "seller-product-description-error"
                    : "seller-product-description-hint"
                }
              />
              {fieldErrors.description ? (
                <p
                  id="seller-product-description-error"
                  role="alert"
                  className={FIELD_ERROR_CLASS}
                >
                  {fieldErrors.description}
                </p>
              ) : (
                <p id="seller-product-description-hint" className={FIELD_HINT_CLASS}>
                  Between 20 and 3000 characters.
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label
                  htmlFor="seller-product-category"
                  className={FIELD_LABEL_CLASS}
                >
                  Category
                </label>
                <Input
                  id="seller-product-category"
                  name="category"
                  list="seller-category-suggestions"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  placeholder="e.g. Templates"
                  maxLength={50}
                  aria-invalid={Boolean(fieldErrors.category)}
                  aria-describedby={
                    fieldErrors.category
                      ? "seller-product-category-error"
                      : "seller-product-category-hint"
                  }
                  className="h-10"
                />
                <datalist id="seller-category-suggestions">
                  {CATEGORY_SUGGESTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                {fieldErrors.category ? (
                  <p
                    id="seller-product-category-error"
                    role="alert"
                    className={FIELD_ERROR_CLASS}
                  >
                    {fieldErrors.category}
                  </p>
                ) : (
                  <p id="seller-product-category-hint" className={FIELD_HINT_CLASS}>
                    Pick a suggestion or type your own.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label htmlFor="seller-product-price" className={FIELD_LABEL_CLASS}>
                  Price (USD)
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
                  >
                    $
                  </span>
                  <Input
                    id="seller-product-price"
                    name="price"
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    max="10000"
                    step="0.01"
                    value={priceInput}
                    onChange={(event) => setPriceInput(event.target.value)}
                    placeholder="9.99"
                    aria-invalid={Boolean(fieldErrors.price)}
                    aria-describedby={
                      fieldErrors.price
                        ? "seller-product-price-error"
                        : "seller-product-price-hint"
                    }
                    className="h-10 pl-7"
                  />
                </div>
                {fieldErrors.price ? (
                  <p id="seller-product-price-error" role="alert" className={FIELD_ERROR_CLASS}>
                    {fieldErrors.price}
                  </p>
                ) : (
                  <p id="seller-product-price-hint" className={FIELD_HINT_CLASS}>
                    $0.01–$10,000. You earn 90% of each sale.
                  </p>
                )}
              </div>
            </div>

            {/* Sale price + file metadata — all server-validated on submit. */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="space-y-2">
                <label
                  htmlFor="seller-product-discount"
                  className={FIELD_LABEL_CLASS}
                >
                  Discount price (USD){" "}
                  <span className="font-normal text-muted-foreground">
                    (optional)
                  </span>
                </label>
                <div className="relative">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
                  >
                    $
                  </span>
                  <Input
                    id="seller-product-discount"
                    name="discountPrice"
                    type="number"
                    inputMode="decimal"
                    min="0.01"
                    max="10000"
                    step="0.01"
                    value={discountInput}
                    onChange={(event) => setDiscountInput(event.target.value)}
                    placeholder="7.99"
                    aria-invalid={Boolean(fieldErrors.discountPrice)}
                    aria-describedby={
                      fieldErrors.discountPrice
                        ? "seller-product-discount-error"
                        : "seller-product-discount-hint"
                    }
                    className="h-10 pl-7"
                  />
                </div>
                {fieldErrors.discountPrice ? (
                  <p
                    id="seller-product-discount-error"
                    role="alert"
                    className={FIELD_ERROR_CLASS}
                  >
                    {fieldErrors.discountPrice}
                  </p>
                ) : (
                  <p
                    id="seller-product-discount-hint"
                    className={FIELD_HINT_CLASS}
                  >
                    Must be lower than the regular price.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="seller-product-file-type"
                  className={FIELD_LABEL_CLASS}
                >
                  File type
                </label>
                <Input
                  id="seller-product-file-type"
                  name="fileType"
                  value={fileTypeInput}
                  onChange={(event) => setFileTypeInput(event.target.value)}
                  placeholder="zip"
                  maxLength={20}
                  aria-invalid={Boolean(fieldErrors.fileType)}
                  aria-describedby={
                    fieldErrors.fileType
                      ? "seller-product-file-type-error"
                      : "seller-product-file-type-hint"
                  }
                  className="h-10"
                />
                {fieldErrors.fileType ? (
                  <p
                    id="seller-product-file-type-error"
                    role="alert"
                    className={FIELD_ERROR_CLASS}
                  >
                    {fieldErrors.fileType}
                  </p>
                ) : (
                  <p
                    id="seller-product-file-type-hint"
                    className={FIELD_HINT_CLASS}
                  >
                    Auto-detected from your upload (e.g. zip, pdf).
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="seller-product-file-size"
                  className={FIELD_LABEL_CLASS}
                >
                  File size
                </label>
                <Input
                  id="seller-product-file-size"
                  name="fileSize"
                  value={fileSizeInput}
                  onChange={(event) => setFileSizeInput(event.target.value)}
                  placeholder="12.4 MB"
                  maxLength={30}
                  aria-invalid={Boolean(fieldErrors.fileSize)}
                  aria-describedby={
                    fieldErrors.fileSize
                      ? "seller-product-file-size-error"
                      : "seller-product-file-size-hint"
                  }
                  className="h-10"
                />
                {fieldErrors.fileSize ? (
                  <p
                    id="seller-product-file-size-error"
                    role="alert"
                    className={FIELD_ERROR_CLASS}
                  >
                    {fieldErrors.fileSize}
                  </p>
                ) : (
                  <p
                    id="seller-product-file-size-hint"
                    className={FIELD_HINT_CLASS}
                  >
                    Auto-detected from your upload (e.g. 12.4 MB).
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="seller-product-previews"
                className={FIELD_LABEL_CLASS}
              >
                Preview images{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </label>
              <Textarea
                id="seller-product-previews"
                name="previewImages"
                value={previewInput}
                onChange={(event) => setPreviewInput(event.target.value)}
                placeholder={
                  "https://example.com/preview-1.jpg\nhttps://example.com/preview-2.jpg"
                }
                rows={3}
                aria-invalid={Boolean(fieldErrors.previewImages)}
                aria-describedby={
                  fieldErrors.previewImages
                    ? "seller-product-previews-error"
                    : "seller-product-previews-hint"
                }
              />
              {fieldErrors.previewImages ? (
                <p
                  id="seller-product-previews-error"
                  role="alert"
                  className={FIELD_ERROR_CLASS}
                >
                  {fieldErrors.previewImages}
                </p>
              ) : (
                <p
                  id="seller-product-previews-hint"
                  className={FIELD_HINT_CLASS}
                >
                  One direct image URL per line, up to 6. Shown in the product
                  gallery.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label htmlFor="seller-product-tags" className={FIELD_LABEL_CLASS}>
                Tags
              </label>
              <Input
                id="seller-product-tags"
                name="tags"
                value={tagsInput}
                onChange={(event) => setTagsInput(event.target.value)}
                placeholder="react, dashboard, admin"
                aria-invalid={Boolean(fieldErrors.tags)}
                aria-describedby={
                  fieldErrors.tags
                    ? "seller-product-tags-error"
                    : "seller-product-tags-hint"
                }
                className="h-10"
              />
              {fieldErrors.tags ? (
                <p id="seller-product-tags-error" role="alert" className={FIELD_ERROR_CLASS}>
                  {fieldErrors.tags}
                </p>
              ) : (
                <p id="seller-product-tags-hint" className={FIELD_HINT_CLASS}>
                  Comma-separated. Up to 10 tags, 2–30 characters each.
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Right column: thumbnail + file upload + submit */}
        <div className="space-y-6 lg:sticky lg:top-24">
          <section className="rounded-2xl border bg-card p-6 shadow-xs">
            <h3 className="text-lg font-semibold">Product thumbnail</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Optional cover image shown on product cards, the home page and
              product details. Without one, PixelMart uses the category cover
              art.
            </p>

            <div className="mt-4 overflow-hidden rounded-xl border">
              <ProductImage
                image={previewImage}
                category={category.trim() || "Uncategorized"}
                alt={
                  previewImage
                    ? "Product thumbnail preview"
                    : "Category cover art fallback preview"
                }
                className="aspect-16/10 w-full"
              />
            </div>

            <div className="mt-4 space-y-2">
              <label
                htmlFor="seller-product-image"
                className={FIELD_LABEL_CLASS}
              >
                Thumbnail image URL
              </label>
              <div className="relative">
                <ImageIcon
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id="seller-product-image"
                  name="image"
                  type="url"
                  inputMode="url"
                  value={imageUrl}
                  disabled={thumbnailBusy}
                  onChange={(event) => {
                    setImageUrl(event.target.value);
                    if (fieldErrors.image) {
                      setFieldErrors((previous) => {
                        const next = { ...previous };
                        delete next.image;
                        return next;
                      });
                    }
                  }}
                  placeholder="https://example.com/thumbnail.jpg"
                  aria-invalid={Boolean(fieldErrors.image) || !parsedImage.ok}
                  aria-describedby={
                    fieldErrors.image
                      ? "seller-product-image-error"
                      : "seller-product-image-hint"
                  }
                  className="h-10 pl-9"
                />
              </div>
              {fieldErrors.image ? (
                <p
                  id="seller-product-image-error"
                  role="alert"
                  className={FIELD_ERROR_CLASS}
                >
                  {fieldErrors.image}
                </p>
              ) : !parsedImage.ok ? (
                <p id="seller-product-image-hint" className={FIELD_ERROR_CLASS}>
                  {parsedImage.message}
                </p>
              ) : (
                <p
                  id="seller-product-image-hint"
                  className={FIELD_HINT_CLASS}
                >
                  Paste a direct image URL or upload a JPG, PNG, WEBP or GIF
                  (max 5 MB). Leave blank for category cover art.
                </p>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={thumbnailBusy}
                onClick={() => imageInputRef.current?.click()}
              >
                {imageUploading ? (
                  <LoaderCircle aria-hidden="true" className="animate-spin" />
                ) : (
                  <Upload aria-hidden="true" />
                )}
                {imageUploading
                  ? "Uploading…"
                  : previewImage
                    ? "Replace image"
                    : "Upload image"}
              </Button>
              {(imageUrl.trim() !== "" ||
                (isEdit && editProduct?.image != null)) && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={thumbnailBusy}
                  onClick={() => {
                    setImageUrl("");
                    setFieldErrors((previous) => {
                      const next = { ...previous };
                      delete next.image;
                      return next;
                    });
                  }}
                >
                  <X aria-hidden="true" />
                  Remove
                </Button>
              )}
              <input
                ref={imageInputRef}
                type="file"
                accept={IMAGE_FILE_ACCEPT}
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
                onChange={(event) => void handleImageChange(event)}
              />
            </div>

            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Thumbnails are public images — never upload your private product
              file here.
            </p>
          </section>

          <section className="rounded-2xl border bg-card p-6 shadow-xs">
            <h3 className="text-lg font-semibold">Digital product file</h3>

            {isEdit && editProduct ? (
              <div className="mt-4 space-y-3">
                {editProduct.file ? (
                  <div className="flex items-start gap-3 rounded-xl border bg-muted/30 p-4">
                    <FileText
                      aria-hidden="true"
                      className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {editProduct.file.name}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {editProduct.file.format
                          ? `${editProduct.file.format.toUpperCase()} · `
                          : ""}
                        {formatFileSize(editProduct.file.size)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-xs text-destructive">
                    No stored file record was found for this product.
                  </p>
                )}
                <p className="text-xs leading-5 text-muted-foreground">
                  The private file can&apos;t be replaced from this form. To use
                  a different file, delete this product (only possible when it
                  has no paid sales) and create a new listing.
                </p>
              </div>
            ) : (
              <>
                <p className="mt-1 text-sm text-muted-foreground">
                  Upload the real digital file buyers will download after
                  payment.
                </p>

                <input
                  ref={fileInputRef}
                  id="seller-product-file"
                  type="file"
                  accept={ACCEPT_ATTRIBUTE}
                  onChange={handleFileChange}
                  disabled={uploadState.status === "uploading" || submitting}
                  className="sr-only"
                />

                <div className="mt-4">
                  {uploadState.status === "idle" && (
                    <div className="rounded-xl border border-dashed p-5 text-center">
                      <span className="mx-auto flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <Upload aria-hidden="true" className="size-5" />
                      </span>
                      <div className="mt-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={openFilePicker}
                          disabled={submitting}
                        >
                          <Upload aria-hidden="true" />
                          Choose file
                        </Button>
                      </div>
                      <p className="mt-3 text-xs leading-5 text-muted-foreground">
                        ZIP, PDF, PNG, JPG or WEBP · up to 50 MB
                      </p>
                    </div>
                  )}

                  {uploadState.status === "uploading" && (
                    <div className="rounded-xl border bg-muted/30 p-4">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <span className="flex min-w-0 items-center gap-2 font-medium">
                          <LoaderCircle
                            aria-hidden="true"
                            className="size-4 shrink-0 animate-spin"
                          />
                          <span className="truncate">{uploadState.fileName}</span>
                        </span>
                        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                          {uploadState.progress}%
                        </span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label="Upload progress"
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={uploadState.progress}
                        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-muted"
                      >
                        <div
                          className="h-full rounded-full bg-primary transition-all duration-200"
                          style={{ width: `${uploadState.progress}%` }}
                        />
                      </div>
                      <p className="mt-3 text-xs text-muted-foreground">
                        Uploading your private file… keep this page open.
                      </p>
                    </div>
                  )}

                  {uploadState.status === "success" && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium">File uploaded</p>
                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {uploadState.fileName} ·{" "}
                            {formatFileSize(uploadState.size)}
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-3"
                        onClick={openFilePicker}
                        disabled={submitting}
                      >
                        <Upload aria-hidden="true" />
                        Replace file
                      </Button>
                    </div>
                  )}

                  {uploadState.status === "error" && (
                    <div
                      role="alert"
                      className="rounded-xl border border-destructive/30 bg-destructive/5 p-4"
                    >
                      <div className="flex items-start gap-2.5">
                        <AlertCircle
                          aria-hidden="true"
                          className="mt-0.5 size-4 shrink-0 text-destructive"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-destructive">
                            Upload failed
                          </p>
                          <p className="mt-1 truncate text-xs text-muted-foreground">
                            {uploadState.fileName}
                          </p>
                          <p className="mt-1.5 text-xs leading-5 text-destructive">
                            {uploadState.message}
                          </p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {canRetryUpload && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const file = lastFileRef.current;
                              if (file) void startUpload(file);
                            }}
                            disabled={submitting}
                          >
                            <RefreshCw aria-hidden="true" />
                            Retry upload
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={openFilePicker}
                          disabled={submitting}
                        >
                          <Upload aria-hidden="true" />
                          Choose another file
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                {fieldErrors.file && (
                  <p role="alert" className={cn(FIELD_ERROR_CLASS, "mt-2")}>
                    {fieldErrors.file}
                  </p>
                )}

                <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                  <ShieldAlert
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0"
                  />
                  Files are stored privately. Only buyers with a paid order can
                  download them.
                </p>
              </>
            )}
          </section>

          <section className="rounded-2xl border bg-card p-6 shadow-xs">
            {formError && (
              <p
                role="alert"
                className="mb-4 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
              >
                {formError}
              </p>
            )}

            {!isEdit && (
              <p className="mb-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <Info aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                New products start as{" "}
                <span className="inline-flex items-center gap-1 font-medium text-foreground">
                  <Clock3 aria-hidden="true" className="size-3.5" />
                  Pending review
                </span>{" "}
                until an admin approves them.
              </p>
            )}

            {isEdit && editProduct && (
              <div className="mb-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Badge variant="outline">Current status</Badge>
                <span className="font-medium text-foreground capitalize">
                  {editProduct.status}
                </span>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              className="h-11 w-full gap-2"
              disabled={submitting || uploadInProgress || imageUploading}
            >
              {submitting ? (
                <LoaderCircle aria-hidden="true" className="animate-spin" />
              ) : isEdit ? (
                <CheckCircle2 aria-hidden="true" />
              ) : (
                <Upload aria-hidden="true" />
              )}
              {submitting
                ? isEdit
                  ? "Saving changes…"
                  : "Submitting product…"
                : isEdit
                  ? "Save changes"
                  : uploadInProgress
                    ? "Waiting for upload…"
                    : imageUploading
                      ? "Waiting for thumbnail…"
                      : "Submit for review"}
            </Button>

            {!isEdit && uploadInProgress && (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Submission unlocks when the file upload finishes.
              </p>
            )}

            {imageUploading && (
              <p className="mt-2 text-center text-xs text-muted-foreground">
                Submission unlocks when the thumbnail upload finishes.
              </p>
            )}

            <Link
              href="/seller/products"
              className={buttonVariants({
                variant: "outline",
                size: "lg",
                className: "mt-3 h-11 w-full",
              })}
            >
              Cancel
            </Link>

            {isEdit && editProduct && (
              <p className="mt-4 flex items-start gap-2 border-t pt-4 text-xs leading-5 text-muted-foreground">
                <Trash2 aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
                Need to remove this listing? Use Delete on the My Products page.
                Products with paid sales are kept for buyers.
              </p>
            )}
          </section>
        </div>
      </form>
    </div>
  );
}
