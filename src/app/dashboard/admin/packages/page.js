"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Package,
  Search,
  Power,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Layers3,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

export default function AdminPackagesPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 10,
  });

  const fetchPackages = useCallback(async (currentPage, currentSearch, currentStatus) => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: "10",
      });

      if (currentSearch.trim()) {
        params.set("search", currentSearch.trim());
      }

      if (currentStatus !== "all") {
        params.set("status", currentStatus);
      }

      const result = await apiRequest(
        `/api/admin/packages?${params.toString()}`
      );

      setPackages(result.data || []);
      setPagination(
        result.pagination || {
          total: 0,
          totalPages: 1,
          limit: 10,
        }
      );
      setPage(currentPage);
    } catch (error) {
      toast.error(error.message || "Failed to load packages.");
      setPackages([]);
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

    if (session.user.role !== "admin") {
      router.replace("/");
      return;
    }

    const timer = window.setTimeout(() => {
      fetchPackages(1, search, status);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, router, fetchPackages, search, status]);

  const handleStatusChange = async (item) => {
    const nextStatus = !item.isActive;
    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${item.name}"?`
    );

    if (!confirmed) return;

    setUpdatingId(item._id);

    try {
      const result = await apiRequest(
        `/api/admin/packages/${item._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: nextStatus }),
        }
      );

      toast.success(result.message || "Package status updated.");
      await fetchPackages(page, search, status);
    } catch (error) {
      toast.error(error.message || "Could not update package status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;
    fetchPackages(nextPage, search, status);
  };

  if (isPending || !session?.user || session.user.role !== "admin") {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto h-8 w-8 animate-spin text-[#34785a]" />
          <p className="mt-3 text-sm text-gray-500">Loading packages...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f9f7] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-[#34785a]"
        >
          <ArrowLeft size={17} />
          Back to Admin Dashboard
        </Link>

        <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[#34785a]">
              <Package size={22} />
              <span className="text-sm font-bold uppercase tracking-wider">
                Admin Management
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Packages Management
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              View and manage all catering packages on CaterPro.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf3ed] text-[#34785a]">
              <Layers3 size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">Total Packages</p>
              <p className="text-2xl font-bold text-gray-900">
                {pagination.total}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search package name or description..."
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 pl-11 pr-4 text-sm outline-none transition focus:border-[#34785a] focus:bg-white focus:ring-2 focus:ring-[#34785a]/10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {[
                { value: "all", label: "All Packages" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setStatus(option.value)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                    status === option.value
                      ? "bg-[#34785a] text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {option.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => fetchPackages(page, search, status)}
                disabled={loading}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                title="Refresh packages"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center">
              <RefreshCw className="h-8 w-8 animate-spin text-[#34785a]" />
              <p className="mt-3 text-sm text-gray-500">
                Loading packages...
              </p>
            </div>
          ) : packages.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <Package size={30} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-gray-800">
                No packages found
              </h3>
              <p className="mt-1 max-w-sm text-sm text-gray-500">
                Try changing your search or status filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">
                  <thead>
                    <tr className="border-b border-gray-100 text-xs uppercase tracking-wider text-gray-500">
                      <th className="px-4 py-4 font-semibold">Package</th>
                      <th className="px-4 py-4 font-semibold">Category</th>
                      <th className="px-4 py-4 font-semibold">Price / Person</th>
                      <th className="px-4 py-4 font-semibold">Min. Guests</th>
                      <th className="px-4 py-4 font-semibold">Status</th>
                      <th className="px-4 py-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {packages.map((item) => (
                      <tr key={item._id} className="transition hover:bg-gray-50">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            {item.image ? (
                              <Image
                                src={item.image}
                                alt={item.name || "Package"}
                                width={56}
                                height={56}
                                unoptimized
                                className="h-14 w-14 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#eaf3ed] text-[#34785a]">
                                <Package size={24} />
                              </div>
                            )}

                            <div className="max-w-[230px]">
                              <p className="font-semibold text-gray-900">
                                {item.name || "Unnamed Package"}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                ID: {item._id}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-4">
                          <span className="rounded-lg bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                            {item.category || "Uncategorized"}
                          </span>
                        </td>

                        <td className="px-4 py-4 font-semibold text-gray-800">
                          ৳{Number(item.pricePerPerson || 0).toLocaleString("en-BD")}
                        </td>

                        <td className="px-4 py-4 text-sm text-gray-600">
                          {item.minGuests || 0} guests
                        </td>

                        <td className="px-4 py-4">
                          {item.isActive ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700">
                              <CheckCircle2 size={14} />
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                              <XCircle size={14} />
                              Inactive
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleStatusChange(item)}
                            disabled={updatingId === item._id}
                            className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                              item.isActive
                                ? "bg-red-50 text-red-600 hover:bg-red-100"
                                : "bg-green-50 text-green-700 hover:bg-green-100"
                            }`}
                          >
                            {updatingId === item._id ? (
                              <RefreshCw size={15} className="animate-spin" />
                            ) : (
                              <Power size={15} />
                            )}
                            {item.isActive ? "Deactivate" : "Activate"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-6 flex flex-col gap-4 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-gray-500">
                  Showing{" "}
                  <span className="font-semibold text-gray-800">
                    {(page - 1) * pagination.limit + 1}
                  </span>
                  {" "}to{" "}
                  <span className="font-semibold text-gray-800">
                    {Math.min(page * pagination.limit, pagination.total)}
                  </span>
                  {" "}of{" "}
                  <span className="font-semibold text-gray-800">
                    {pagination.total}
                  </span>
                  {" "}packages
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changePage(page - 1)}
                    disabled={page <= 1}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={19} />
                  </button>

                  <span className="min-w-24 text-center text-sm font-semibold text-gray-700">
                    Page {page} of {Math.max(1, pagination.totalPages)}
                  </span>

                  <button
                    type="button"
                    onClick={() => changePage(page + 1)}
                    disabled={page >= pagination.totalPages}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronRight size={19} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  );
}