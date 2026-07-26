/**
 * -------------------------------------------------------
 * File: Header.tsx
 *
 * Purpose:
 * Sticky top navigation bar containing global tools and quick actions.
 *
 * Responsibilities:
 * - Present global search input field linked to routing
 * - Show current user's profile icon and handle user settings dropdown
 * - Surface active notification count
 * - Expose current subscription plan context explicitly to the user
 * -------------------------------------------------------
 */
"use client";

import {
  BellRing,
  Search,
  LogOut,
  User,
  Settings,
  Crown,
  Star,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useUIStore } from "@/store/ui-store";
import { useAuthStore } from "@/store/auth-store";
import { authService } from "@/services/api-auth";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { subscriptionService } from "@/services/api-subscription";

export function Header() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const isMobileMenuOpen = useUIStore((s) => s.isMobileMenuOpen);
  const setMobileMenuOpen = useUIStore((s) => s.setMobileMenuOpen);
  const activeNotificationCount = useUIStore((s) => s.activeNotificationCount);
  const plan = useUIStore((s) => s.plan);
  const setPlan = useUIStore((s) => s.setPlan);
  const { user, logout } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!plan) {
      subscriptionService
        .get()
        .then((data) => setPlan(data.plan))
        .catch(() => {});
    }
  }, [plan, setPlan]);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  return (
    <header className="sticky top-4 z-30 flex h-14 items-center gap-4 mx-4 mt-4 rounded-[var(--radius)] glass-panel px-4 lg:px-6">
      {/* Mobile menu trigger */}
      <Button
        variant="ghost"
        size="icon"
        className="lg:hidden"
        onClick={() => setMobileMenuOpen(true)}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          viewBox="0 0 16 16"
        >
          <path
            fill="currentColor"
            d="M1.5 1h13a.5.5 0 0 1 0 1H1.5A.5.5 0 0 1 1 1v1a.5.5 0 0 1 .5.5V4a.5.5 0 0 1-1 0V2a.5.5 0 0 1 .5-.5zM0 7h16a.5.5 0 0 1 0 1H0a.5.5 0 0 1 0-1zm0 4h16a.5.5 0 0 1 0 1H0a.5.5 0 0 1 0-1z"
          />
        </svg>
      </Button>

      {/* Search */}
      <div className="hidden lg:flex items-center w-[520px] rounded-lg border border-border bg-background/60 backdrop-blur-md px-3 shadow-sm transition-[box-shadow,border-color] duration-200 focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2">
        <Search
          className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-foreground shrink-0"
          onClick={handleSearch}
        />
        <input
          placeholder="Search tasks, projects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSearch();
          }}
          className="flex-1 bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>

      {/* Right side actions */}
      <div className="flex items-center gap-1 sm:gap-2 ml-auto">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          onClick={() => router.push("/search")}
        >
          <Search className="h-4 w-4" />
        </Button>

        <Button variant="ghost" size="icon" className="relative">
          <BellRing className="h-4 w-4" />
          {activeNotificationCount > 0 && (
            <span className="absolute -right-0.5 top-0 h-2 w-2 rounded-full bg-primary ring-2 ring-background" />
          )}
        </Button>

        {plan && (
          <Link
            href="/subscription"
            className="flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border border-border/50 bg-background/40 hover:bg-accent transition-colors"
            title="View subscription plans"
          >
            {plan === "enterprise" ? (
              <Crown className="h-3 w-3 text-yellow-500" />
            ) : plan === "professional" ? (
              <Star className="h-3 w-3 text-blue-400" />
            ) : (
              <Zap className="h-3 w-3 text-muted-foreground" />
            )}
            <span
              className={
                plan === "enterprise"
                  ? "text-yellow-500"
                  : plan === "professional"
                    ? "text-blue-400"
                    : "text-muted-foreground"
              }
            >
              {plan === "enterprise"
                ? "Enterprise"
                : plan === "professional"
                  ? "Pro"
                  : "Free"}
            </span>
          </Link>
        )}

        <div className="relative" ref={dropdownRef}>
          <div
            className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-xs font-medium text-primary-foreground cursor-pointer hover:opacity-90 ring-1 ring-border/60 transition-opacity overflow-hidden"
            onClick={() => setProfileOpen(!profileOpen)}
            title={user?.firstName || user?.name || "User"}
          >
            {mounted ? (
              user?.avatar ? (
                <img
                  src={user.avatar}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : user?.firstName ? (
                user.firstName.charAt(0).toUpperCase()
              ) : user?.name ? (
                user.name.charAt(0).toUpperCase()
              ) : (
                "U"
              )
            ) : (
              ""
            )}
          </div>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-[var(--radius)] glass-panel-heavy p-1 z-50">
              <div className="px-3 py-2 border-b border-border/60">
                <p className="text-sm font-medium">{user?.name || "User"}</p>
                <p className="text-xs text-muted-foreground">
                  {user?.email || "No email"}
                </p>
              </div>
              <Link
                href="/profile"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors"
              >
                <User className="h-4 w-4" /> Profile
              </Link>
              <Link
                href="/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors"
              >
                <Settings className="h-4 w-4" /> Settings
              </Link>
              <button
                onClick={() => {
                  logout();
                  setProfileOpen(false);
                  authService.logout().catch(() => {});
                  router.replace("/login");
                }}
                className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-accent transition-colors w-full text-left text-destructive"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
