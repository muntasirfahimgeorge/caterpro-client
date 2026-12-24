"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  UtensilsCrossed,
  Menu,
  X,
  LayoutDashboard,
  Package,
  CalendarDays,
  LogOut,
  UserRound,
  Bell,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession, signOut } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const pathname = usePathname();
  const router = useRouter();

  const user = session?.user;
  const role = user?.role || "guest";

  const notificationPath =
    role === "customer"
      ? "/dashboard/customer/notifications"
      : "/dashboard/manager/notifications";

  useEffect(() => {
    let active = true;

    if (user && ["customer", "manager"].includes(role)) {
      apiRequest("/api/notifications/my")
        .then((result) => {
          if (active) {
            setUnreadCount(result.unreadCount || 0);
          }
        })
        .catch(() => {
          if (active) setUnreadCount(0);
        });
    }

    return () => {
      active = false;
    };
  }, [user, role, pathname]);

  const publicLinks = [
    { label: "Home", href: "/" },
    { label: "Packages", href: "/packages" },
    { label: "About", href: "/about" },
    { label: "Contact", href: "/contact" },
  ];

  const roleLinks = {
    customer: [
      {
        label: "My Dashboard",
        href: "/dashboard/customer",
        icon: LayoutDashboard,
      },
      {
        label: "My Bookings",
        href: "/dashboard/customer#bookings",
        icon: CalendarDays,
      },
    ],
    manager: [
      {
        label: "Dashboard",
        href: "/dashboard/manager",
        icon: LayoutDashboard,
      },
      {
        label: "Manage Packages",
        href: "/dashboard/manager/packages",
        icon: Package,
      },
      {
        label: "Bookings",
        href: "/dashboard/manager#bookings",
        icon: CalendarDays,
      },
    ],
    admin: [
      {
        label: "Admin Dashboard",
        href: "/dashboard/admin",
        icon: LayoutDashboard,
      },
    ],
  };

  const accountLinks = user ? roleLinks[role] || [] : [];

  const isActive = (href) => {
    const cleanHref = href.split("#")[0];

    if (cleanHref === "/") {
      return pathname === "/";
    }

    return pathname === cleanHref || pathname.startsWith(`${cleanHref}/`);
  };

  const linkClass = (href) =>
    `text-sm font-semibold transition ${
      isActive(href)
        ? "text-[#176b45]"
        : "text-gray-600 hover:text-[#176b45]"
    }`;

  const closeMobile = () => setMobileOpen(false);

  const handleLogout = async () => {
    try {
      const result = await signOut();

      if (result?.error) {
        toast.error(result.error.message || "Logout failed.");
        return;
      }

      setMobileOpen(false);
      toast.success("You have been signed out.");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Logout failed.");
    }
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#e5e9e5] bg-white/95 backdrop-blur">
      <nav className="container-width flex min-h-20 items-center justify-between gap-4">
        <Link
          href="/"
          onClick={closeMobile}
          className="flex shrink-0 items-center gap-2"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176b45] text-white">
            <UtensilsCrossed size={22} />
          </span>

          <span className="text-2xl font-extrabold tracking-tight text-[#17251f]">
            Cater<span className="text-[#176b45]">Pro</span>
          </span>
        </Link>

        <div className="hidden items-center gap-6 xl:gap-8 xl:flex">
          {publicLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={linkClass(item.href)}
            >
              {item.label}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 xl:flex">
          {!isPending && !user && (
            <>
              <Link
                href="/login"
                className="rounded-xl px-4 py-3 text-sm font-semibold text-[#176b45] transition hover:bg-[#e9f3ed]"
              >
                Sign In
              </Link>

              <Link
                href="/register"
                className="rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#105536]"
              >
                Get Started
              </Link>
            </>
          )}

          {!isPending && user && (
            <>
              {accountLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#176b45] transition hover:bg-[#e9f3ed]"
                  >
                    <Icon size={17} />
                    {item.label}
                  </Link>
                );
              })}

              {["customer", "manager"].includes(role) && (
                <Link
                  href={notificationPath}
                  aria-label={`Notifications, ${unreadCount} unread`}
                  className={`relative flex h-10 w-10 items-center justify-center rounded-xl transition ${
                    isActive(notificationPath)
                      ? "bg-[#e9f3ed] text-[#176b45]"
                      : "text-gray-600 hover:bg-[#e9f3ed] hover:text-[#176b45]"
                  }`}
                >
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
                </Link>
              )}

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-xl border border-[#e5e9e5] px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          )}

          {isPending && (
            <div className="h-10 w-28 animate-pulse rounded-xl bg-gray-100" />
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((previous) => !previous)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e9f3ed] text-[#176b45] xl:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-[#e5e9e5] bg-white px-5 py-5 shadow-lg xl:hidden">
          <div className="container-width flex flex-col gap-1">
            {publicLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobile}
                className={`rounded-lg px-3 py-3 text-sm font-semibold ${
                  isActive(item.href)
                    ? "bg-[#e9f3ed] text-[#176b45]"
                    : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                {item.label}
              </Link>
            ))}

            {!isPending && user && (
              <>
                <div className="my-2 border-t border-[#e5e9e5]" />

                <div className="flex items-center gap-2 px-3 py-2 text-xs font-bold uppercase tracking-wider text-gray-400">
                  <UserRound size={15} />
                  {user.name || role}
                </div>

                {accountLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMobile}
                      className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-semibold text-[#176b45] hover:bg-[#e9f3ed]"
                    >
                      <Icon size={18} />
                      {item.label}
                    </Link>
                  );
                })}

                {["customer", "manager"].includes(role) && (
                  <Link
                    href={notificationPath}
                    onClick={closeMobile}
                    className="flex items-center justify-between rounded-lg px-3 py-3 text-sm font-semibold text-[#176b45] hover:bg-[#e9f3ed]"
                  >
                    <span className="flex items-center gap-3">
                      <Bell size={18} />
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 flex items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </>
            )}

            {!isPending && !user && (
              <>
                <div className="my-2 border-t border-[#e5e9e5]" />

                <Link
                  href="/login"
                  onClick={closeMobile}
                  className="rounded-lg px-3 py-3 text-sm font-semibold text-[#176b45] hover:bg-[#e9f3ed]"
                >
                  Sign In
                </Link>

                <Link
                  href="/register"
                  onClick={closeMobile}
                  className="rounded-xl bg-[#176b45] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[#105536]"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}