"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell, Package,
  Plus,
  CalendarDays,
  Users,
  CheckCircle2,
  Clock3,
  XCircle,
  RefreshCw,
  Loader2,
  ArrowRight,
  LayoutDashboard,
  UtensilsCrossed,
  TrendingUp,
  ClipboardList,
  UserRound, } from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date) => {
  if (!date) return "Date not available";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusStyle = {
  pending: "bg-amber-100 text-amber-700",
  confirmed: "bg-blue-100 text-blue-700",
  preparation: "bg-purple-100 text-purple-700",
  in_progress: "bg-indigo-100 text-indigo-700",
  completed: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-gray-100 text-gray-600",
};

const nextProgress = {
  confirmed: {
    value: "preparation",
    label: "Start Preparation",
  },
  preparation: {
    value: "in_progress",
    label: "Start Event",
  },
  in_progress: {
    value: "completed",
    label: "Complete Event",
  },
};

export default function ManagerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [packages, setPackages] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [packageResult, bookingResult] = await Promise.all([
        apiRequest("/api/packages/manager/mine"),
        apiRequest("/api/bookings/manager/mine"),
      ]);

      setPackages(packageResult.data || []);
      setBookings(bookingResult.data || []);
    } catch (err) {
      setError(err.message || "Unable to load dashboard information.");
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

    let active = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const [packageResult, bookingResult] = await Promise.all([
          apiRequest("/api/packages/manager/mine"),
          apiRequest("/api/bookings/manager/mine"),
        ]);

        if (active) {
          setPackages(packageResult.data || []);
          setBookings(bookingResult.data || []);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load dashboard information.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [session, isPending, router]);

  const handleAccept = async (bookingId) => {
    setProcessingId(bookingId);

    try {
      const result = await apiRequest(
        `/api/bookings/${bookingId}/accept`,
        { method: "PATCH" }
      );

      toast.success(result.message || "Booking accepted successfully.");
      await loadDashboard();
    } catch (err) {
      toast.error(err.message || "Unable to accept booking.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (bookingId) => {
    const reason = window.prompt(
      "Please enter a reason for rejecting this booking:"
    );

    if (reason === null) return;

    if (reason.trim().length < 5) {
      toast.error("Please enter a reason of at least 5 characters.");
      return;
    }

    setProcessingId(bookingId);

    try {
      const result = await apiRequest(
        `/api/bookings/${bookingId}/reject`,
        {
          method: "PATCH",
          body: JSON.stringify({ reason: reason.trim() }),
        }
      );

      toast.success(result.message || "Booking rejected.");
      await loadDashboard();
    } catch (err) {
      toast.error(err.message || "Unable to reject booking.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleProgress = async (bookingId, status) => {
    setProcessingId(bookingId);

    try {
      const result = await apiRequest(
        `/api/bookings/${bookingId}/progress`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

      toast.success(result.message || "Event progress updated.");
      await loadDashboard();
    } catch (err) {
      toast.error(err.message || "Unable to update event progress.");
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
        <Loader2 size={34} className="animate-spin text-primary" />
      </main>
    );
  }

  const activePackages = packages.filter(
    (item) => item.isActive !== false
  );

  const pendingBookings = bookings.filter(
    (item) => item.status === "pending"
  );

  const confirmedBookings = bookings.filter(
    (item) =>
      ["confirmed", "preparation", "in_progress"].includes(item.status)
  );

  const completedBookings = bookings.filter(
    (item) => item.status === "completed"
  );

  const managerName =
    session.user.name?.trim()?.split(" ")[0] || "Manager";

  return (
    <main className="min-h-screen bg-[#f7f9f7] py-9 sm:py-12">
      <div className="container-width">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-primary">
              <LayoutDashboard size={17} />
              Manager Workspace
            </div>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#17251f] sm:text-4xl">
              Welcome back, {managerName}!
            </h1>

            <p className="mt-2 text-sm text-gray-500 sm:text-base">
              Manage your catering business, packages and event bookings.
            </p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Dashboard
          </button>
        </div>

        <section className="mb-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Total Packages
              </p>
              <Package className="text-primary" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-[#17251f]">
              {loading ? "—" : packages.length}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              All your packages
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Active Packages
              </p>
              <UtensilsCrossed className="text-green-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-green-700">
              {loading ? "—" : activePackages.length}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Currently available
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Pending Requests
              </p>
              <Clock3 className="text-amber-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-amber-600">
              {loading ? "—" : pendingBookings.length}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Awaiting your response
            </p>
          </div>

          <div className="rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-500">
                Completed Events
              </p>
              <CheckCircle2 className="text-blue-600" size={21} />
            </div>
            <p className="mt-3 text-3xl font-bold text-blue-700">
              {loading ? "—" : completedBookings.length}
            </p>
            <p className="mt-1 text-xs text-gray-400">
              Successfully completed
            </p>
          </div>
        </section>

        <section className="mb-9">
          <div className="mb-4">
            <h2 className="text-xl font-bold text-[#17251f]">
              Quick Actions
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Quickly access your main management tools.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            <Link
              href="/dashboard/manager/notifications"
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e9f3ed] text-primary">
                <Bell size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-[#17251f]">
                  Notifications
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  View booking requests and event updates
                </p>
              </div>
              <ArrowRight size={18} className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-primary" />
            </Link>

            <Link
              href="/dashboard/manager/profile"
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e9f3ed] text-primary">
                <UserRound size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-[#17251f]">
                  Business Profile
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Update your personal and business information
                </p>
              </div>
              <ArrowRight size={18} className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-primary" />
            </Link>
            <Link
              href="/dashboard/manager/packages/new"
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e9f3ed] text-primary">
                <Plus size={23} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-[#17251f]">
                  Create Package
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Add a new catering package
                </p>
              </div>
              <ArrowRight size={18} className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-primary" />
            </Link>

            <Link
              href="/dashboard/manager/packages"
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#e9f3ed] text-primary">
                <Package size={23} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-[#17251f]">
                  Manage Packages
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Edit and manage your packages
                </p>
              </div>
              <ArrowRight size={18} className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-primary" />
            </Link>

            <a
              href="#bookings"
              className="group flex items-center gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ClipboardList size={23} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-[#17251f]">
                  View Bookings
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Review customer requests
                </p>
              </div>
              <ArrowRight size={18} className="text-gray-400 transition group-hover:translate-x-1 group-hover:text-primary" />
            </a>
          </div>
        </section>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
            <button
              type="button"
              onClick={loadDashboard}
              className="ml-3 font-bold underline"
            >
              Try again
            </button>
          </div>
        )}

        <section
          id="bookings"
          className="mb-9 overflow-hidden rounded-2xl border border-gray-200 bg-white"
        >
          <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#17251f]">
                Recent Bookings
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Review requests and manage event progress.
              </p>
            </div>

            <span className="w-fit rounded-full bg-[#e9f3ed] px-3 py-1.5 text-xs font-bold text-primary">
              {bookings.length} Total Bookings
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-48 items-center justify-center">
              <Loader2 size={30} className="animate-spin text-primary" />
            </div>
          ) : bookings.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <CalendarDays className="mx-auto h-11 w-11 text-gray-300" />
              <h3 className="mt-4 font-bold text-gray-800">
                No bookings yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Customer booking requests will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {bookings.slice(0, 10).map((booking) => {
                const progress = nextProgress[booking.status];
                const isProcessing = processingId === booking._id;

                return (
                  <article
                    key={booking._id}
                    className="p-5 transition hover:bg-gray-50/70"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-bold text-[#17251f]">
                            {booking.packageName ||
                              booking.package?.name ||
                              "Catering Booking"}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyle[booking.status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {(booking.status || "pending").replaceAll("_", " ")}
                          </span>
                        </div>

                        <div className="mt-3 grid gap-2 text-sm text-gray-500 sm:grid-cols-2">
                          <p className="flex items-center gap-2">
                            <Users size={15} />
                            {booking.guestCount || 0} guests
                          </p>

                          <p className="flex items-center gap-2">
                            <CalendarDays size={15} />
                            {formatDate(booking.eventDate)}
                          </p>

                          <p className="flex items-center gap-2">
                            <Clock3 size={15} />
                            {booking.eventTime || "Time not specified"}
                          </p>

                          <p className="flex items-center gap-2">
                            <TrendingUp size={15} />
                            {formatPrice(booking.totalPrice)}
                          </p>
                        </div>

                        {booking.customerName && (
                          <p className="mt-3 text-xs text-gray-500">
                            Customer: {booking.customerName}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-2 lg:justify-end">
                        {booking.status === "pending" && (
                          <>
                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleAccept(booking._id)}
                              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-green-700 disabled:opacity-50"
                            >
                              {isProcessing ? (
                                <Loader2 size={14} className="animate-spin" />
                              ) : (
                                <CheckCircle2 size={14} />
                              )}
                              Accept
                            </button>

                            <button
                              type="button"
                              disabled={isProcessing}
                              onClick={() => handleReject(booking._id)}
                              className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                            >
                              <XCircle size={14} />
                              Reject
                            </button>
                          </>
                        )}

                        {progress && (
                          <button
                            type="button"
                            disabled={isProcessing}
                            onClick={() =>
                              handleProgress(booking._id, progress.value)
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-bold text-white hover:bg-primary-dark disabled:opacity-50"
                          >
                            {isProcessing ? (
                              <Loader2 size={14} className="animate-spin" />
                            ) : (
                              <ArrowRight size={14} />
                            )}
                            {progress.label}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#17251f]">
                Package Overview
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                A quick look at your catering packages.
              </p>
            </div>

            <Link
              href="/dashboard/manager/packages"
              className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
            >
              View All Packages
              <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="flex min-h-36 items-center justify-center">
              <Loader2 size={26} className="animate-spin text-primary" />
            </div>
          ) : packages.length === 0 ? (
            <div className="p-8 text-center">
              <Package className="mx-auto h-9 w-9 text-gray-300" />
              <p className="mt-3 text-sm text-gray-500">
                You have not created any packages yet.
              </p>
              <Link
                href="/dashboard/manager/packages/new"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white"
              >
                <Plus size={16} />
                Create Package
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {packages.slice(0, 5).map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col justify-between gap-2 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <h3 className="font-semibold text-gray-800">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      {item.category?.name || "Catering Package"} ·{" "}
                      {item.menuItems?.length || 0} menu items
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-[#17251f]">
                      {formatPrice(item.pricePerPerson)} / person
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.isActive !== false
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {item.isActive !== false ? "Active" : "Inactive"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="mt-6 flex items-center gap-2 text-xs text-gray-400">
          <CheckCircle2 size={14} />
          {confirmedBookings.length} events currently in progress
        </div>
      </div>
    </main>
  );
}