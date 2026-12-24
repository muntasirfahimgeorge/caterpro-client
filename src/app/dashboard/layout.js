"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { useSession } from "@/lib/auth-client";

const allowedRoles = ["admin", "manager", "customer"];

export default function DashboardLayout({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const requiredRole = pathname.split("/")[2];
  const userRole = session?.user?.role;

  const hasValidRole =
    allowedRoles.includes(requiredRole) && userRole === requiredRole;

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (!hasValidRole) {
      router.replace("/unauthorized");
    }
  }, [isPending, session, hasValidRole, router]);

  if (isPending || !session?.user || !hasValidRole) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#fafaf8] px-4">
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#e9f3ed] text-[#176b45]">
            {isPending ? (
              <LoaderCircle size={28} className="animate-spin" />
            ) : (
              <ShieldCheck size={28} />
            )}
          </span>
          <h1 className="mt-5 text-xl font-bold text-[#17251f]">
            Verifying Access
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Please wait while we verify your account permissions.
          </p>
        </div>
      </main>
    );
  }

  return children;
}