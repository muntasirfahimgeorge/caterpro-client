"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  RefreshCw,
  Search,
  Users,
  MapPin,
  ClipboardList,
} from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const bookingStatuses = [
  "pending",
  "confirmed",
  "preparation",
  "in_progress",
  "completed",
  "rejected",
  "cancelled",
];

const paymentStatuses = [
  "unpaid",
  "pending",
  "paid",
  "failed",
  "refunded",
];

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  preparation: "bg-purple-50 text-purple-700",
  in_progress: "bg-indigo-50 text-indigo-700",
  completed: "bg-green-50 text-green-700",
  rejected: "bg-red-50 text-red-700",
  cancelled: "bg-gray-100 text-gray-600",
};

const paymentStyles = {
  unpaid: "bg-gray-100 text-gray-700",
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
  refunded: "bg-purple-50 text-purple-700",
};

const formatLabel = (value) => {
  if (!value) return "Unknown";

  return value
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return date.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export default function AdminBookingsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 10,
  });

  const fetchBookings = useCallback(async (
    currentPage,
    currentStatus,
    currentPaymentStatus
  ) => {
    setLoading(true);

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: "10",
      });

      if (currentStatus !== "all") {
        params.set("status", currentStatus);
      }

      if (currentPaymentStatus !== "all") {
        params.set("paymentStatus", currentPaymentStatus);
      }

      const result = await apiRequest(
        `/api/admin/bookings?${params.toString()}`
      );

      setBookings(result.data || []);
      setPagination(
        result.pagination || {
          total: 0,
          totalPages: 1,
          limit: 10,
        }
      );
      setPage(currentPage);
    } catch (error) {
      toast.error(error.message || "Failed to load bookings.");
      setBookings([]);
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
      fetchBookings(1, status, paymentStatus);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, router, fetchBookings, status, paymentStatus]);

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;

    fetchBookings(nextPage, status, paymentStatus);
  };

  if (isPending || !session?.user || session.user.role !== "admin") {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto h-8 w-8 animate-spin text-[#34785a]" />
          <p className="mt-3 text-sm text-gray-500">
            Loading bookings...
          </p>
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
              <ClipboardList size={22} />
              <span className="text-sm font-bold uppercase tracking-wider">
                Admin Management
              </span>
            </div>

            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Bookings Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Monitor customer bookings, event details and payment statuses.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-5 py-4 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf3ed] text-[#34785a]">
              <CalendarDays size={22} />
            </div>
            <div>
              <p className="text-xs font-medium text-gray-500">
                Total Bookings
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {pagination.total}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-6 grid gap-4 md:grid-cols-2">
            <div>
              <label
                htmlFor="booking-status"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Booking Status
              </label>

              <select
                id="booking-status"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#34785a] focus:ring-2 focus:ring-[#34785a]/10"
              >
                <option value="all">All Booking Statuses</option>
                {bookingStatuses.map((item) => (
                  <option key={item} value={item}>
                    {formatLabel(item)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="payment-status"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Payment Status
              </label>

              <select
                id="payment-status"
                value={paymentStatus}
                onChange={(event) => setPaymentStatus(event.target.value)}
                className="h-12 w-full rounded-xl border border-gray-200 bg-gray-50 px-4 text-sm outline-none transition focus:border-[#34785a] focus:ring-2 focus:ring-[#34785a]/10"
              >
                <option value="all">All Payment Statuses</option>
                {paymentStatuses.map((item) => (
                  <option key={item} value={item}>
                    {formatLabel(item)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h2 className="font-bold text-gray-900">
                All Customer Bookings
              </h2>
              <p className="mt-1 text-xs text-gray-500">
                Booking records are read-only for administrators.
              </p>
            </div>

            <button
              type="button"
              onClick={() => fetchBookings(page, status, paymentStatus)}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center">
              <RefreshCw className="h-8 w-8 animate-spin text-[#34785a]" />
              <p className="mt-3 text-sm text-gray-500">
                Loading bookings...
              </p>
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <CalendarDays size={30} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-gray-800">
                No bookings found
              </h3>

              <p className="mt-1 max-w-sm text-sm text-gray-500">
                No bookings match the selected filters.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <article
                    key={booking._id}
                    className="rounded-2xl border border-gray-100 p-4 transition hover:border-[#d5e5d9] hover:bg-[#fcfdfc] sm:p-5"
                  >
                    <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-bold text-gray-900">
                            {booking.packageName || "Catering Package"}
                          </h3>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              statusStyles[booking.status] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {formatLabel(booking.status)}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              paymentStyles[booking.paymentStatus] ||
                              "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {formatLabel(booking.paymentStatus)}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-gray-400">
                          Booking ID: {booking._id}
                        </p>

                        <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-[#eaf3ed] p-2 text-[#34785a]">
                              <Users size={17} />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">
                                Customer
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-gray-800">
                                {booking.customerName || "Customer"}
                              </p>
                              <p className="mt-0.5 break-all text-xs text-gray-500">
                                {booking.customerEmail || "No email"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                              <CalendarDays size={17} />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">
                                Event Date
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-gray-800">
                                {formatDate(booking.eventDate)}
                              </p>
                              <p className="mt-0.5 text-xs text-gray-500">
                                {booking.eventTime || "Time not specified"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-purple-50 p-2 text-purple-600">
                              <Users size={17} />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">
                                Guest Count
                              </p>
                              <p className="mt-0.5 text-sm font-semibold text-gray-800">
                                {booking.guestCount || 0} guests
                              </p>
                              <p className="mt-0.5 text-xs text-gray-500">
                                ৳{Number(booking.pricePerPerson || 0).toLocaleString("en-BD")} / person
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                              <MapPin size={17} />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">
                                Event Address
                              </p>
                              <p className="mt-0.5 break-words text-sm font-medium text-gray-800">
                                {booking.eventAddress || "Not specified"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-green-50 p-2 text-green-600">
                              <CreditCard size={17} />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">
                                Total Amount
                              </p>
                              <p className="mt-0.5 text-lg font-bold text-[#34785a]">
                                ৳{Number(booking.totalAmount || 0).toLocaleString("en-BD")}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-gray-100 p-2 text-gray-600">
                              <Clock size={17} />
                            </div>
                            <div>
                              <p className="text-xs text-gray-400">
                                Booking Submitted
                              </p>
                              <p className="mt-0.5 text-sm font-medium text-gray-800">
                                {formatDate(booking.createdAt)}
                              </p>
                            </div>
                          </div>
                        </div>

                        {booking.rejectionReason ? (
                          <div className="mt-4 rounded-xl bg-red-50 p-3">
                            <p className="text-xs font-bold text-red-700">
                              Rejection Reason
                            </p>
                            <p className="mt-1 text-sm text-red-600">
                              {booking.rejectionReason}
                            </p>
                          </div>
                        ) : null}

                        {booking.specialInstructions ? (
                          <div className="mt-4 rounded-xl bg-gray-50 p-3">
                            <p className="text-xs font-bold text-gray-600">
                              Special Instructions
                            </p>
                            <p className="mt-1 text-sm text-gray-600">
                              {booking.specialInstructions}
                            </p>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </article>
                ))}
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
                  {" "}bookings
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