"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock3,
  ArrowRight,
  Receipt,
  Home,
  AlertCircle,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";
import { apiRequest } from "@/lib/api";

const resultConfig = {
  paid: {
    title: "Payment Successful!",
    description: "Your payment has been verified by CaterPro.",
    icon: CheckCircle2,
    color: "text-green-600",
    background: "bg-green-50",
  },
  failed: {
    title: "Payment Failed",
    description: "This payment attempt was unsuccessful.",
    icon: XCircle,
    color: "text-red-600",
    background: "bg-red-50",
  },
  cancelled: {
    title: "Payment Cancelled",
    description: "This payment attempt was cancelled.",
    icon: AlertCircle,
    color: "text-orange-600",
    background: "bg-orange-50",
  },
  pending: {
    title: "Payment Verification Pending",
    description: "Your payment has not been confirmed yet.",
    icon: Clock3,
    color: "text-yellow-600",
    background: "bg-yellow-50",
  },
  risk_review: {
    title: "Payment Under Review",
    description: "Your transaction requires additional verification.",
    icon: ShieldCheck,
    color: "text-orange-600",
    background: "bg-orange-50",
  },
};

function PaymentResultContent() {
  const searchParams = useSearchParams();
  const transactionId = searchParams.get("transactionId");

  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const verifyPayment = async () => {
      if (!transactionId) {
        setError("Transaction ID is missing. Please check your payment history.");
        setLoading(false);
        return;
      }

      try {
        const result = await apiRequest(
          `/api/payments/my/${encodeURIComponent(transactionId)}`
        );

        if (active) {
          setPayment(result.data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to verify this transaction right now.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    verifyPayment();

    return () => {
      active = false;
    };
  }, [transactionId]);

  const status = payment?.status || "pending";
  const result = resultConfig[status] || resultConfig.pending;
  const Icon = result.icon;

  const formatAmount = (amount, currency) => {
    if (typeof amount !== "number") return "—";

    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
      maximumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#fafaf8] px-4 py-12">
      <section className="w-full max-w-xl rounded-3xl border border-[#e5e9e5] bg-white p-7 text-center shadow-sm sm:p-10">
        {loading ? (
          <>
            <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
              <LoaderCircle size={42} className="animate-spin text-[#176b45]" />
            </div>
            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#176b45]">
              CATERPRO PAYMENT
            </p>
            <h1 className="text-2xl font-bold text-[#17251f] sm:text-3xl">
              Verifying Your Payment
            </h1>
            <p className="mt-4 text-sm leading-7 text-gray-500">
              Please wait while we securely retrieve your transaction status.
            </p>
          </>
        ) : (
          <>
            <div className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full ${result.background}`}>
              <Icon size={42} className={result.color} />
            </div>

            <p className="mb-3 text-xs font-bold tracking-[0.2em] text-[#176b45]">
              CATERPRO PAYMENT
            </p>

            <h1 className="text-2xl font-bold text-[#17251f] sm:text-3xl">
              {error ? "Unable to Verify Payment" : result.title}
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-gray-500">
              {error || result.description}
            </p>

            {payment && (
              <div className="mt-6 space-y-3 rounded-xl border border-[#e5e9e5] bg-[#fafaf8] p-4 text-left">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">Transaction ID</span>
                  <span className="break-all text-right font-semibold text-[#17251f]">
                    {payment.transactionId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">Package</span>
                  <span className="text-right font-semibold text-[#17251f]">
                    {payment.packageName || "Catering Package"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">Amount</span>
                  <span className="font-semibold text-[#17251f]">
                    {formatAmount(payment.amount, payment.currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-gray-500">Verified Status</span>
                  <span className={`font-bold ${result.color}`}>
                    {payment.status.toUpperCase()}
                  </span>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-6 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-800">
                Your transaction has not been declared successful. Check Payment History for the latest recorded status.
              </div>
            )}

            {!error && status === "paid" && (
              <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-green-800">
                The server has confirmed this payment. You can review the transaction in Payment History.
              </div>
            )}

            {!error && ["pending", "risk_review"].includes(status) && (
              <div className="mt-6 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-800">
                Do not initiate another payment until you have checked the current transaction status.
              </div>
            )}

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/dashboard/customer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#105536]"
              >
                <Home size={17} />
                Dashboard
              </Link>
              <Link
                href="/dashboard/customer/payments"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e5e9e5] px-6 py-3 text-sm font-semibold text-[#17251f] transition hover:bg-gray-50"
              >
                <Receipt size={17} />
                Payment History
                <ArrowRight size={16} />
              </Link>
            </div>
          </>
        )}
      </section>
    </main>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[75vh] items-center justify-center bg-[#fafaf8]">
          <Clock3 className="animate-pulse text-[#176b45]" size={36} />
        </main>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}