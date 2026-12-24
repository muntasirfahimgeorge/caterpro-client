"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  LoaderCircle,
  Receipt,
  RefreshCw,
  XCircle,
  AlertCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const statusConfig = {
  paid: {
    label: "Paid",
    className: "bg-green-100 text-green-700",
    icon: CheckCircle2,
  },
  pending: {
    label: "Pending",
    className: "bg-yellow-100 text-yellow-700",
    icon: Clock3,
  },
  failed: {
    label: "Failed",
    className: "bg-red-100 text-red-700",
    icon: XCircle,
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-gray-100 text-gray-700",
    icon: XCircle,
  },
  risk_review: {
    label: "Under Review",
    className: "bg-orange-100 text-orange-700",
    icon: AlertCircle,
  },
  refunded: {
    label: "Refunded",
    className: "bg-purple-100 text-purple-700",
    icon: RefreshCw,
  },
};

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatAmount(amount, currency = "BDT") {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);
}

export default function CustomerPaymentHistoryPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await apiRequest("/api/payments/my");
      setPayments(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err.message || "Unable to load payment history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "customer") {
      router.replace(`/dashboard/${session.user.role}`);
      return;
    }

    const timer = window.setTimeout(() => {
      loadPayments();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [session, isPending, router]);

  const paidPayments = payments.filter(
    (payment) => payment.status === "paid"
  );

  const pendingPayments = payments.filter(
    (payment) => payment.status === "pending"
  );

  const totalPaid = paidPayments.reduce(
    (total, payment) => total + (Number(payment.amount) || 0),
    0
  );

  if (isPending || !session?.user || session.user.role !== "customer") {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle className="h-8 w-8 animate-spin text-[#2f6b4f]" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f9f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/customer"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-[#2f6b4f]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-[#2f6b4f]">
              Customer Dashboard
            </p>
            <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
              Payment History
            </h1>
            <p className="mt-2 text-gray-500">
              View and track all your catering package payments.
            </p>
          </div>

          <button
            type="button"
            onClick={loadPayments}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Receipt size={22} />
            </div>
            <p className="text-sm text-gray-500">Total Transactions</p>
            <p className="mt-1 text-3xl font-bold text-gray-900">
              {payments.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
              <CreditCard size={22} />
            </div>
            <p className="text-sm text-gray-500">Total Paid</p>
            <p className="mt-1 text-3xl font-bold text-gray-900">
              {formatAmount(totalPaid)}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
              <Clock3 size={22} />
            </div>
            <p className="text-sm text-gray-500">Pending Payments</p>
            <p className="mt-1 text-3xl font-bold text-gray-900">
              {pendingPayments.length}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-col gap-2 border-b border-gray-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                All Transactions
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Your complete payment records.
              </p>
            </div>
            <span className="text-sm font-medium text-gray-500">
              {payments.length} transaction(s)
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3">
              <LoaderCircle className="h-8 w-8 animate-spin text-[#2f6b4f]" />
              <p className="text-sm text-gray-500">
                Loading payment history...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <AlertCircle className="mb-3 h-10 w-10 text-red-500" />
              <h3 className="font-semibold text-gray-900">
                Could not load payments
              </h3>
              <p className="mt-2 max-w-md text-sm text-gray-500">{error}</p>
              <button
                type="button"
                onClick={loadPayments}
                className="mt-5 rounded-xl bg-[#2f6b4f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#24543d]"
              >
                Try Again
              </button>
            </div>
          ) : payments.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gray-100 text-gray-400">
                <Receipt size={30} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">
                No Payments Yet
              </h3>
              <p className="mt-2 max-w-md text-sm text-gray-500">
                Your payment transactions will appear here after you complete
                a catering booking payment.
              </p>
              <Link
                href="/dashboard/customer#bookings"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2f6b4f] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#24543d]"
              >
                View My Bookings
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Package</th>
                    <th className="px-6 py-4 font-semibold">Transaction</th>
                    <th className="px-6 py-4 font-semibold">Date</th>
                    <th className="px-6 py-4 font-semibold">Amount</th>
                    <th className="px-6 py-4 font-semibold">Method</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {payments.map((payment) => {
                    const status =
                      statusConfig[payment.status] || statusConfig.pending;
                    const StatusIcon = status.icon;

                    return (
                      <tr
                        key={payment._id || payment.transactionId}
                        className="transition hover:bg-gray-50"
                      >
                        <td className="px-6 py-5">
                          <p className="font-semibold text-gray-900">
                            {payment.packageName || "Catering Package"}
                          </p>
                          <p className="mt-1 text-xs text-gray-500">
                            Booking: {payment.bookingId || "—"}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <p className="max-w-48 truncate text-sm font-medium text-gray-700">
                            {payment.transactionId || "—"}
                          </p>
                          {payment.bankTransactionId && (
                            <p className="mt-1 max-w-48 truncate text-xs text-gray-400">
                              Bank: {payment.bankTransactionId}
                            </p>
                          )}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <CalendarDays size={15} />
                            {formatDate(payment.paidAt || payment.createdAt)}
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <p className="font-bold text-gray-900">
                            {formatAmount(payment.amount, payment.currency)}
                          </p>
                        </td>

                        <td className="px-6 py-5">
                          <span className="text-sm text-gray-600">
                            {payment.gateway || "SSLCommerz"}
                          </span>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${status.className}`}
                          >
                            <StatusIcon size={13} />
                            {status.label}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="mt-6 flex flex-col justify-between gap-3 rounded-2xl border border-[#e2eadf] bg-[#f0f6ee] p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-semibold text-gray-900">
              Need help with a payment?
            </h3>
            <p className="mt-1 text-sm text-gray-600">
              Contact our team if you have any transaction-related questions.
            </p>
          </div>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[#2f6b4f] hover:underline sm:self-center"
          >
            Contact Support
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </main>
  );
}