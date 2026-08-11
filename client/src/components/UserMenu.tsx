import { useAuth } from "@/_core/hooks/useAuth";
import { LogOut, Settings } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { cn } from "@/lib/utils";

/**
 * Persistent user identity menu. Once signed in, the user's avatar and name are
 * always visible; hovering (or tapping) reveals a dropdown with account links
 * and a Sign out action. When signed out it renders a Sign in button.
 */
export function UserMenu({
  hideWhenAnon = false,
}: {
  /** Render nothing instead of a Sign in button when signed out. */
  hideWhenAnon?: boolean;
}) {
  const [, setLocation] = useLocation();
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  if (!user) {
    if (hideWhenAnon) return null;
    return (
      <button
        type="button"
        onClick={() => setLocation("/login")}
        className="rounded-md px-3 py-1.5 text-sm font-medium text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(262_70%_85%)] dark:hover:bg-[hsl(var(--secondary))]"
      >
        Sign in
      </button>
    );
  }

  const initials = (user.name ?? "U")
    .split(" ")
    .map(part => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  const handleSignOut = () => {
    setOpen(false);
    void logout();
    setLocation("/");
  };

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="inline-flex items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-[hsl(262_70%_85%)] hover:text-[hsl(var(--foreground))] dark:hover:bg-[hsl(var(--secondary))]"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Signed in as ${user.name ?? user.email}`}
      >
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--secondary))] text-xs font-semibold text-[hsl(var(--foreground))]">
          {initials}
        </span>
        <span className="max-w-24 truncate text-sm text-[hsl(var(--muted))] sm:max-w-40">
          {user.name ?? user.email}
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--card))] shadow-lg"
        >
          <div className="border-b border-[hsl(var(--border))] px-3 py-2.5">
            <p className="truncate text-sm font-medium text-[hsl(var(--foreground))]">
              {user.name ?? "Signed in"}
            </p>
            {user.email && (
              <p className="mt-0.5 truncate text-xs text-[hsl(var(--muted))]">
                {user.email}
              </p>
            )}
          </div>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              setLocation("/settings");
            }}
            className={cn(
              "flex w-full items-center gap-2 px-3 py-2 text-left text-sm",
              "text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--secondary))]"
            )}
          >
            <Settings className="size-4" />
            Settings
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={handleSignOut}
            className={cn(
              "flex w-full items-center gap-2 border-t border-[hsl(var(--border))] px-3 py-2 text-left text-sm",
              "text-[hsl(var(--muted))] transition-colors hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--foreground))]"
            )}
          >
            <LogOut className="size-4" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}
