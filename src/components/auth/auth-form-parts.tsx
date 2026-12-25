
"use client";

import type { ReactNode } from "react";
import { Check, CircleAlert, Eye, EyeOff, type LucideIcon } from "lucide-react";
import { Checkbox } from "@base-ui/react/checkbox";

export const AUTH_LABEL_CLASS =
  "text-sm leading-none font-semibold text-[#29213B] dark:text-gray-200";

export const AUTH_INPUT_CLASS =
  "h-11 rounded-xl border-[#DED9EB] bg-[#F8F7FC] pl-10 text-sm text-[#29213B] shadow-none placeholder:text-[#9992AC] transition-all hover:border-violet-300 focus-visible:border-violet-500 focus-visible:ring-4 focus-visible:ring-violet-500/10 dark:border-white/10 dark:bg-[#292235] dark:text-white dark:placeholder:text-gray-500 dark:hover:border-violet-400";

export const AUTH_SUBMIT_CLASS =
  "h-12 w-full rounded-xl bg-linear-to-r from-[#9417F5] via-[#7229EB] to-[#5035E9] text-sm font-bold text-white shadow-[0_9px_22px_rgba(111,45,220,0.25)] transition-all hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(111,45,220,0.35)] focus-visible:ring-4 focus-visible:ring-violet-500/25 disabled:opacity-60";

export function AuthFieldIcon({ icon: Icon }: { icon: LucideIcon }) {
  return (
    <Icon
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#89819D] dark:text-gray-400"
    />
  );
}

export function FieldError({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <p
      id={id}
      className="flex items-start gap-1.5 text-xs text-destructive"
    >
      <CircleAlert className="mt-0.5 size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
    >
      <CircleAlert className="mt-0.5 size-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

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
      className="absolute top-1/2 right-2 -translate-y-1/2 rounded-lg p-2 text-[#89819D] transition-colors hover:bg-violet-100 hover:text-violet-700 focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:outline-none dark:text-gray-400 dark:hover:bg-white/10 dark:hover:text-white"
    >
      {visible ? (
        <EyeOff aria-hidden="true" className="size-4" />
      ) : (
        <Eye aria-hidden="true" className="size-4" />
      )}
    </button>
  );
}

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
    <label className="flex cursor-pointer items-start gap-2.5 text-sm text-[#77718A] select-none dark:text-gray-400">
      <Checkbox.Root
        checked={checked}
        disabled={disabled}
        onCheckedChange={(next) => onCheckedChange(next)}
        aria-invalid={invalid ? true : undefined}
        aria-describedby={describedBy}
        className={`mt-px flex size-5 shrink-0 items-center justify-center rounded-md border bg-white transition-colors outline-none has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-violet-500/30 data-checked:border-violet-600 data-checked:bg-violet-600 data-disabled:opacity-50 dark:bg-[#292235] ${
          invalid
            ? "border-destructive"
            : "border-[#DAD4E8] hover:border-violet-500 dark:border-white/20"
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
