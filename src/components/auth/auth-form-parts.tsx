"use client";

import type { ReactNode } from "react";
import { Check, CircleAlert, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { Checkbox } from "@base-ui/react/checkbox";

/**
 * Presentational building blocks shared by the login and signup forms.
 * Nothing in here touches authentication — state, validation and the
 * Better Auth calls all stay inside the form components themselves.
 */

export const AUTH_LABEL_CLASS =
  "text-sm leading-none font-medium text-foreground";

/** Applied on top of the shadcn `Input`; `pl-10` leaves room for the icon. */
export const AUTH_INPUT_CLASS =
  "h-10 rounded-xl border-input bg-background pl-10 text-[0.95rem] text-foreground shadow-xs placeholder:text-muted-foreground hover:border-ring focus-visible:border-violet-500 focus-visible:ring-violet-500/20";

/** Applied on top of the shadcn `Button` for the primary submit action. */
export const AUTH_SUBMIT_CLASS =
  "h-11 w-full rounded-xl bg-linear-to-r from-violet-600 to-indigo-600 text-[0.95rem] font-semibold text-white shadow-lg shadow-violet-600/25 hover:from-violet-500 hover:to-indigo-500 hover:shadow-violet-600/40 focus-visible:ring-violet-500/40";

/** Leading icon rendered inside an input wrapper (`relative`). */
export function AuthFieldIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <Icon
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
    />
  );
}

/** Inline validation message shown under a field. */
export function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p
      id={id}
      className="flex items-start gap-1.5 text-sm text-destructive"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

/** Form-level error banner (server errors, network failures). */
export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
    >
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

/** Eye / eye-off button positioned at the right edge of a password input. */
export function PasswordToggle({
  visible,
  onToggle,
}: {
  visible: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={visible ? "Hide password" : "Show password"}
      className="absolute top-1/2 right-2 -translate-y-1/2 rounded-md p-1.5 text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:outline-none"
    >
      {visible ? (
        <EyeOff aria-hidden="true" className="size-4" />
      ) : (
        <Eye aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}

/** Base UI checkbox with the auth-page styling; the label content is `children`. */
export function AuthCheckbox({
  checked,
  onCheckedChange,
  disabled,
  invalid,
  describedBy,
  children,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-muted-foreground select-none">
      <Checkbox.Root
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next)}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className={`mt-px flex size-5 shrink-0 items-center justify-center rounded-md border bg-background transition-colors outline-none has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-violet-500/30 data-checked:border-violet-600 data-checked:bg-violet-600 data-disabled:opacity-50 ${
          invalid ? "border-destructive" : "border-input hover:border-ring"
        }`}
      >
        <Checkbox.Indicator>
          <Check aria-hidden="true" className="size-3.5 text-white" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <span className="leading-5">{children}</span>
    </label>
  );
}