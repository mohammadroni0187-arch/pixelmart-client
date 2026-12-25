"use client";

import { useEffect, useSyncExternalStore } from "react";
import { MoonStar, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

const THEME_STORAGE_KEY = "pixelmart-theme";
const THEME_CHANGE_EVENT = "pixelmart:theme-change";

function subscribe(onStoreChange: () => void) {
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

function getSnapshot() {
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot() {
  // The new design system is light-first; the inline script in the root
  // layout applies a saved dark preference before hydration.
  return false;
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    const dark = savedTheme === "dark";
    document.documentElement.classList.toggle("dark", dark);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggleTheme = () => {
    const nextIsDark = !isDark;
    document.documentElement.classList.toggle("dark", nextIsDark);
    window.localStorage.setItem(THEME_STORAGE_KEY, nextIsDark ? "dark" : "light");
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Switch to ${isDark ? "light" : "dark"} theme`}
      aria-pressed={isDark}
      title={`Switch to ${isDark ? "light" : "dark"} theme`}
      className="size-10 rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
      onClick={toggleTheme}
    >
      {isDark ? (
        <Sun aria-hidden="true" className="size-[1.125rem]" />
      ) : (
        <MoonStar aria-hidden="true" className="size-[1.125rem]" />
      )}
    </Button>
  );
}
