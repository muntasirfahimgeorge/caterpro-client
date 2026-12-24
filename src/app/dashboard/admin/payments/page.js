"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  RefreshCw,
  Search,
  Wallet,
  CheckCircle2,
  Clock3,
  XCircle,
  Receipt,
  CalendarDays,
} from "lucide-react";
import toast from "react-hot-toast";

import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const paymentStatuses = [
  "pending",
  "paid",
  "failed",
  "cancelled",
  "risk_review",
];

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  paid: "bg-green-50 text-green-700",
  failed: "bg-red-50 text-red-700",
  cancelled: "bg-gray-100 text-gray-600",
  risk_review: "bg-purple-50 text-purple-700",
};

const formatMoney = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const formatDate = (value) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Invalid date";

  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatLabel = (value) =>
  String(value || "unknown")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

function StatCard({ title, value, description, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-[#e5e9e5] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#17251f]">
            {value}
          </h3>
          <p className="mt-2 text-xs text-gray-500">{description}</p>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

export default function AdminPaymentsPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
    limit: 10,
  });

  const fetchPayments = useCallback(
    async (currentPage, currentStatus, currentSearch) => {
      setLoading(true);

      try {
        const params = new URLSearchParams({
          page: String(currentPage),
          limit: "10",
        });

        if (currentStatus !== "all") {
          params.set("status", currentStatus);
        }

        if (currentSearch.trim()) {
          params.set("search", currentSearch.trim());
        }

        const result = await apiRequest(
          `/api/admin/payments?${params.toString()}`
        );

        setPayments(result.data || []);
        setSummary(result.summary || {});
        setPagination(
          result.pagination || {
            total: 0,
            totalPages: 1,
            limit: 10,
          }
        );
        setPage(currentPage);
      } catch (error) {
        toast.error(error.message || "Failed to load payment records.");
        setPayments([]);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "admin") {
      toast.error("Admin access is required.");
      router.replace("/");
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || session?.user?.role !== "admin") return;

    const timer = window.setTimeout(() => {
      fetchPayments(1, status, search);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, status, search, fetchPayments]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchInput);
    }, 400);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > pagination.totalPages) return;

    fetchPayments(nextPage, status, search);
  };

  const totalPaid = summary.paid?.amount || 0;
  const totalTransactions = Object.values(summary).reduce(
    (total, item) => total + Number(item.count || 0),
    0
  );

  if (isPending || !session?.user || session.user.role !== "admin") {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto h-8 w-8 animate-spin text-[#34785a]" />
          <p className="mt-3 text-sm text-gray-500">
            Checking administrator access...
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
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#34785a] hover:underline"
        >
          <ArrowLeft size={17} />
          Back to Admin Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#34785a]">
              <CreditCard size={17} />
              Administration
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#17251f] md:text-3xl">
              Payment Management
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Monitor transactions and review payment activity across CaterPro.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchPayments(1, status, search)}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e5e9e5] bg-white px-4 py-3 text-sm font-semibold text-[#17251f] transition hover:border-[#34785a] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Transactions"
            value={totalTransactions}
            description="All recorded payment attempts"
            icon={Receipt}
            color="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Paid Revenue"
            value={formatMoney(totalPaid)}
            description="Successfully verified payments"
            icon={Wallet}
            color="bg-green-50 text-green-600"
          />

          <StatCard
            title="Pending Payments"
            value={summary.pending?.count || 0}
            description={formatMoney(summary.pending?.amount)}
            icon={Clock3}
            color="bg-amber-50 text-amber-600"
          />

          <StatCard
            title="Failed Payments"
            value={summary.failed?.count || 0}
            description={formatMoney(summary.failed?.amount)}
            icon={XCircle}
            color="bg-red-50 text-red-600"
          />
        </section>

        <section className="mt-6 rounded-2xl border border-[#e5e9e5] bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-[#17251f]">
              Transaction Records
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search and inspect payment transactions.
            </p>
          </div>

          <div className="mb-5 grid gap-3 md:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search transaction, customer or package..."
                className="h-12 w-full rounded-xl border border-[#e5e9e5] bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#34785a] focus:ring-2 focus:ring-[#34785a]/10"
              />
            </div>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="h-12 rounded-xl border border-[#e5e9e5] bg-white px-4 text-sm outline-none focus:border-[#34785a]"
            >
              <option value="all">All payment statuses</option>
              {paymentStatuses.map((item) => (
                <option key={item} value={item}>
                  {formatLabel(item)}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="text-center">
                <RefreshCw
                  size={30}
                  className="mx-auto animate-spin text-[#34785a]"
                />
                <p className="mt-3 text-sm text-gray-500">
                  Loading payment records...
                </p>
              </div>
            </div>
          ) : payments.length === 0 ? (
            <div className="rounded-xl bg-[#fafaf8] px-4 py-16 text-center">
              <CreditCard
                size={38}
                className="mx-auto text-gray-400"
              />
              <h3 className="mt-4 font-semibold text-[#17251f]">
                No payment records found
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Try another search or status filter.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e5e9e5] text-xs uppercase tracking-wide text-gray-500">
                      <th className="px-3 py-4 font-semibold">Transaction</th>
                      <th className="px-3 py-4 font-semibold">Customer</th>
                      <th className="px-3 py-4 font-semibold">Package</th>
                      <th className="px-3 py-4 font-semibold">Amount</th>
                      <th className="px-3 py-4 font-semibold">Gateway</th>
                      <th className="px-3 py-4 font-semibold">Date</th>
                      <th className="px-3 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {payments.map((payment) => (
                      <tr
                        key={payment._id}
                        className="border-b border-[#f0f2ef] last:border-0 hover:bg-[#fafcf9]"
                      >
                        <td className="px-3 py-4">
                          <p className="font-semibold text-[#17251f]">
                            {payment.transactionId || "Unavailable"}
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            ID: {payment.bookingId || "Unavailable"}
                          </p>
                        </td>

                        <td className="px-3 py-4">
                          <p className="font-semibold text-[#17251f]">
                            {payment.customerName || "Customer"}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            {payment.customerEmail || "No email"}
                          </p>
                        </td>

                        <td className="px-3 py-4 font-medium text-gray-700">
                          {payment.packageName || "Catering Package"}
                        </td>

                        <td className="px-3 py-4 font-bold text-[#17251f]">
                          {formatMoney(payment.amount)}
                        </td>

                        <td className="px-3 py-4 text-gray-600">
                          {payment.gateway || "N/A"}
                        </td>

                        <td className="px-3 py-4 text-gray-600">
                          <div className="flex items-center gap-2">
                            <CalendarDays size={15} className="text-gray-400" />
                            {formatDate(payment.createdAt)}
                          </div>
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[payment.status] || "bg-gray-100 text-gray-600"}`}
                          >
                            {formatLabel(payment.status)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e5e9e5] pt-5">
                <p className="text-sm text-gray-500">
                  Showing {payments.length} of {pagination.total} transactions
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1 || loading}
                    onClick={() => changePage(page - 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e5e9e5] px-3 py-2 text-sm font-medium text-gray-700 hover:border-[#34785a] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <span className="px-2 text-sm font-semibold text-[#17251f]">
                    {page} / {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages || loading}
                    onClick={() => changePage(page + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#e5e9e5] px-3 py-2 text-sm font-medium text-gray-700 hover:border-[#34785a] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>

        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Successful Payments",
              value: summary.paid?.count || 0,
              amount: summary.paid?.amount || 0,
              icon: CheckCircle2,
              color: "text-green-600",
            },
            {
              title: "Cancelled Payments",
              value: summary.cancelled?.count || 0,
              amount: summary.cancelled?.amount || 0,
              icon: XCircle,
              color: "text-gray-500",
            },
            {
              title: "Risk Review",
              value: summary.risk_review?.count || 0,
              amount: summary.risk_review?.amount || 0,
              icon: Clock3,
              color: "text-purple-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#e5e9e5] bg-white p-5"
              >
                <div className="flex items-center gap-3">
                  <Icon size={21} className={item.color} />
                  <p className="font-semibold text-[#17251f]">
                    {item.title}
                  </p>
                </div>

                <p className="mt-4 text-2xl font-bold text-[#17251f]">
                  {item.value}
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  {formatMoney(item.amount)}
                </p>
              </div>
            );
          })}
        </section>
      </div>
    </main>
  );
}