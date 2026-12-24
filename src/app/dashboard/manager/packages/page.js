"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Package,
  Power,
  Loader2,
  RefreshCw,
  Utensils,
  Pencil,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

export default function ManagerPackagesPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const loadPackages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest("/api/packages/manager/mine");
      setPackages(result.data || []);
    } catch (err) {
      setError(err.message || "Failed to load packages.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "manager") {
      router.replace("/dashboard/customer");
      return;
    }

    const timer = setTimeout(() => {
      loadPackages();
    }, 0);

    return () => clearTimeout(timer);
  }, [session, isPending, router, loadPackages]);

  const handleDeactivate = async (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${item.name}"?`
    );

    if (!confirmed) return;

    setProcessingId(item._id);

    try {
      const result = await apiRequest(
        `/api/packages/${item._id}`,
        { method: "DELETE" }
      );

      toast.success(result.message || "Package deactivated successfully.");
      await loadPackages();
    } catch (err) {
      toast.error(err.message || "Failed to deactivate package.");
    } finally {
      setProcessingId(null);
    }
  };

  if (
    isPending ||
    !session?.user ||
    session.user.role !== "manager"
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f9f7]">
        <Loader2 size={32} className="animate-spin text-primary" />
      </main>
    );
  }

  const activeCount = packages.filter(
    (item) => item.isActive !== false
  ).length;

  return (
    <main className="min-h-screen bg-[#f7f9f7] py-10">
      <div className="container-width">
        <Link
          href="/dashboard/manager"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-primary"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-wider text-primary">
              Manager Workspace
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#17251f]">
              My Packages
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your catering packages and menus.
            </p>
          </div>

          <Link
            href="/dashboard/manager/packages/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <Plus size={18} />
            Create Package
          </Link>
        </div>

        <div className="mb-7 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm font-medium text-gray-500">Total Packages</p>
            <p className="mt-2 text-3xl font-bold">{packages.length}</p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <p className="text-sm font-medium text-gray-500">Active Packages</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {activeCount}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between gap-3 border-b border-gray-200 p-5">
            <h2 className="text-lg font-bold">All Packages</h2>

            <button
              type="button"
              onClick={loadPackages}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 size={30} className="animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="font-semibold text-red-600">{error}</p>
              <button
                type="button"
                onClick={loadPackages}
                className="mt-4 rounded-lg bg-primary px-5 py-2 text-sm font-semibold text-white"
              >
                Try Again
              </button>
            </div>
          ) : packages.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <Package size={45} className="mx-auto text-gray-300" />
              <h3 className="mt-4 text-xl font-bold text-gray-800">
                No packages yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Create your first catering package to get started.
              </p>
              <Link
                href="/dashboard/manager/packages/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white"
              >
                <Plus size={17} />
                Create Your First Package
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {packages.map((item) => {
                const active = item.isActive !== false;

                return (
                  <article
                    key={item._id}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center"
                  >
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.name}
                          fill
                          unoptimized
                          sizes="80px"
                          className="object-cover"
                        />
                      ) : (
                        <Utensils size={30} className="text-primary" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-gray-900">{item.name}</h3>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            active
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {active ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <p className="mt-1 line-clamp-2 text-sm text-gray-500">
                        {item.description}
                      </p>
                      <p className="mt-1 text-sm text-gray-500">
                        {item.category?.name || "Uncategorized"}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-600">
                        <span>
                          ৳{Number(item.pricePerPerson || 0).toLocaleString("en-BD")} / person
                        </span>
                        <span>Min. {item.minGuests || 1} guests</span>
                        <span>{item.menuItems?.length || 0} menu items</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/dashboard/manager/packages/${item._id}/edit`}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary/30 px-3 py-2 text-sm font-semibold text-primary hover:bg-secondary"
                      >
                        <Pencil size={15} />
                        Edit
                      </Link>

                      {active && (
                        <button
                          type="button"
                          disabled={processingId === item._id}
                          onClick={() => handleDeactivate(item)}
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {processingId === item._id ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Power size={15} />
                          )}
                          Deactivate
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}