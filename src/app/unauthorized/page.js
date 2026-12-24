"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import {
  ShieldAlert,
  ArrowLeft,
  LayoutDashboard,
  Home,
} from "lucide-react";

const dashboardRoutes = {
  admin: "/dashboard/admin",
  manager: "/dashboard/manager",
  customer: "/dashboard/customer",
};

export default function UnauthorizedPage() {
  const { data: session, isPending } = useSession();

  const dashboardLink = dashboardRoutes[session?.user?.role];

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#fafaf8] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[#e5e9e5] bg-white p-8 text-center shadow-sm sm:p-12">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-red-50 text-red-600">
          <ShieldAlert size={40} />
        </span>

        <p className="mt-7 text-sm font-bold uppercase tracking-[0.2em] text-red-600">
          Access Denied
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-[#17251f]">
          Unauthorized Access
        </h1>

        <p className="mt-4 text-sm leading-7 text-gray-500">
          Sorry, you do not have permission to access this page.
          Please use an account with the appropriate role or return
          to an authorized area.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {!isPending && dashboardLink && (
            <Link
              href={dashboardLink}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#105536]"
            >
              <LayoutDashboard size={17} />
              My Dashboard
            </Link>
          )}

          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dfe6df] px-6 py-3.5 text-sm font-bold text-[#17251f] transition hover:bg-[#f0f5f1]"
          >
            <Home size={17} />
            Back to Home
          </Link>
        </div>

        <Link
          href="/packages"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] hover:underline"
        >
          <ArrowLeft size={15} />
          Explore Packages
        </Link>
      </div>
    </main>
  );
}