"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  UserRound,
  BriefcaseBusiness,
  Package,
  CalendarDays,
  CreditCard,
  Wallet,
  Clock3,
  CheckCircle2,
  ArrowUpRight,
  RefreshCw,
  AlertCircle,
  LayoutDashboard,
  Tags,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";

import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const formatMoney = (amount) =>
  `৳${Number(amount || 0).toLocaleString("en-BD")}`;

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  pending: "bg-amber-50 text-amber-700",
  confirmed: "bg-blue-50 text-blue-700",
  preparation: "bg-purple-50 text-purple-700",
  in_progress: "bg-indigo-50 text-indigo-700",
  completed: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
  cancelled: "bg-gray-100 text-gray-600",
};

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

function QuickLink({ href, title, description, icon: Icon }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-xl border border-[#e5e9e5] p-4 transition hover:border-[#176b45] hover:bg-[#f7faf7]"
    >
      <div className="rounded-xl bg-[#e9f3ed] p-3 text-[#176b45]">
        <Icon size={21} />
      </div>

      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-[#17251f]">{title}</h3>
        <p className="mt-1 text-xs text-gray-500">{description}</p>
      </div>

      <ArrowUpRight
        size={18}
        className="text-gray-400 transition group-hover:text-[#176b45]"
      />
    </Link>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

    let active = true;

    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const result = await apiRequest("/api/admin/dashboard");

        if (active) {
          setDashboard(result.data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load dashboard information.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [isPending, session]);

  if (isPending || !session?.user || session.user.role !== "admin") {
    return (
      <main className="flex min-h-[70vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-[#176b45]" size={30} />
          <p className="mt-3 text-sm text-gray-500">
            Checking administrator access...
          </p>
        </div>
      </main>
    );
  }

  const stats = dashboard?.stats || {};

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers ?? 0,
      description: "All registered accounts",
      icon: Users,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Customers",
      value: stats.totalCustomers ?? 0,
      description: "Customer accounts",
      icon: UserRound,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Managers",
      value: stats.totalManagers ?? 0,
      description: "Catering managers",
      icon: BriefcaseBusiness,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Total Packages",
      value: stats.totalPackages ?? 0,
      description: `${stats.activePackages ?? 0} currently active`,
      icon: Package,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Total Bookings",
      value: stats.totalBookings ?? 0,
      description: `${stats.pendingBookings ?? 0} awaiting approval`,
      icon: CalendarDays,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Completed Events",
      value: stats.completedBookings ?? 0,
      description: "Successfully completed",
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
  ];

  const bookingStatuses = dashboard?.bookingStatus || [];
  const recentBookings = dashboard?.recentBookings || [];

  const totalStatusBookings = bookingStatuses.reduce(
    (total, item) => total + item.count,
    0
  );

  return (
    <main className="min-h-screen bg-[#f7f9f6]">
      <div className="container-width py-8 md:py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#176b45]">
              <ShieldCheck size={17} />
              Administration
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-[#17251f] md:text-3xl">
              Admin Dashboard
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Monitor your catering platform and manage operations.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.refresh()}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e5e9e5] bg-white px-4 py-3 text-sm font-semibold text-[#17251f] transition hover:border-[#176b45]"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center rounded-2xl border border-[#e5e9e5] bg-white">
            <div className="text-center">
              <RefreshCw
                size={30}
                className="mx-auto animate-spin text-[#176b45]"
              />
              <p className="mt-3 text-sm text-gray-500">
                Loading dashboard statistics...
              </p>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <AlertCircle className="mb-3 text-red-600" size={26} />
            <h2 className="font-bold text-red-800">
              Dashboard could not be loaded
            </h2>
            <p className="mt-2 text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => router.refresh()}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {statCards.map((item) => (
                <StatCard key={item.title} {...item} />
              ))}
            </section>

            <section className="mt-6 grid gap-5 lg:grid-cols-3">
              <div className="rounded-2xl border border-[#e5e9e5] bg-white p-6 lg:col-span-2">
                <div className="flex items-center gap-2">
                  <Wallet className="text-[#176b45]" size={21} />
                  <h2 className="font-bold text-[#17251f]">
                    Financial Overview
                  </h2>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-3">
                  <div className="rounded-xl bg-[#f0f7f2] p-5">
                    <p className="text-sm text-gray-500">Paid Revenue</p>
                    <p className="mt-2 text-2xl font-bold text-[#176b45]">
                      {formatMoney(stats.paidRevenue)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#f7f4ff] p-5">
                    <p className="text-sm text-gray-500">Transactions</p>
                    <p className="mt-2 text-2xl font-bold text-purple-700">
                      {stats.totalPayments ?? 0}
                    </p>
                  </div>

                  <div className="rounded-xl bg-[#fff8eb] p-5">
                    <p className="text-sm text-gray-500">Categories</p>
                    <p className="mt-2 text-2xl font-bold text-amber-700">
                      {stats.totalCategories ?? 0}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5e9e5] bg-white p-6">
                <div className="flex items-center gap-2">
                  <Clock3 className="text-[#176b45]" size={21} />
                  <h2 className="font-bold text-[#17251f]">
                    Booking Status
                  </h2>
                </div>

                {bookingStatuses.length === 0 ? (
                  <p className="py-8 text-center text-sm text-gray-500">
                    No booking activity yet.
                  </p>
                ) : (
                  <div className="mt-5 space-y-4">
                    {bookingStatuses.map((item) => {
                      const percentage = totalStatusBookings
                        ? (item.count / totalStatusBookings) * 100
                        : 0;

                      return (
                        <div key={item._id}>
                          <div className="mb-2 flex justify-between text-sm">
                            <span className="capitalize text-gray-600">
                              {(item._id || "Unknown").replaceAll("_", " ")}
                            </span>
                            <span className="font-semibold text-[#17251f]">
                              {item.count}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                            <div
                              className="h-full rounded-full bg-[#176b45]"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>

            <section className="mt-6 rounded-2xl border border-[#e5e9e5] bg-white p-6">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-[#17251f]">
                    Recent Bookings
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Latest reservations across CaterPro
                  </p>
                </div>

                <Link
                  href="/dashboard/admin/bookings"
                  className="text-sm font-semibold text-[#176b45] hover:underline"
                >
                  View all bookings
                </Link>
              </div>

              {recentBookings.length === 0 ? (
                <div className="rounded-xl bg-[#fafaf8] py-12 text-center">
                  <CalendarDays
                    size={32}
                    className="mx-auto text-gray-400"
                  />
                  <p className="mt-3 text-sm text-gray-500">
                    No bookings available yet.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#e5e9e5] text-xs uppercase tracking-wide text-gray-500">
                        <th className="px-3 py-3 font-semibold">Package</th>
                        <th className="px-3 py-3 font-semibold">Customer</th>
                        <th className="px-3 py-3 font-semibold">Event Date</th>
                        <th className="px-3 py-3 font-semibold">Amount</th>
                        <th className="px-3 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentBookings.map((booking) => (
                        <tr
                          key={booking._id}
                          className="border-b border-[#f0f2ef] last:border-0"
                        >
                          <td className="px-3 py-4 font-semibold text-[#17251f]">
                            {booking.packageName || "Catering Package"}
                          </td>
                          <td className="px-3 py-4 text-gray-600">
                            {booking.customerName || "Customer"}
                          </td>
                          <td className="px-3 py-4 text-gray-600">
                            {formatDate(booking.eventDate)}
                          </td>
                          <td className="px-3 py-4 font-semibold text-[#17251f]">
                            {formatMoney(booking.totalAmount)}
                          </td>
                          <td className="px-3 py-4">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                                statusStyles[booking.status] ||
                                "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {(booking.status || "unknown").replaceAll(
                                "_",
                                " "
                              )}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className="mt-6">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-[#17251f]">
                  Management Center
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Manage users, packages, bookings and transactions.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <QuickLink
                  href="/dashboard/admin/users"
                  title="Manage Users"
                  description="View accounts and update roles"
                  icon={Users}
                />
                <QuickLink
                  href="/dashboard/admin/packages"
                  title="Manage Packages"
                  description="Monitor and control packages"
                  icon={Package}
                />
                <QuickLink
                  href="/dashboard/admin/bookings"
                  title="Manage Bookings"
                  description="Review all event reservations"
                  icon={CalendarDays}
                />
                <QuickLink
                  href="/dashboard/admin/payments"
                  title="Transactions"
                  description="Review payment records"
                  icon={CreditCard}
                />
                <QuickLink
                  href="/dashboard/admin/categories"
                  title="Categories"
                  description="Organize catering categories"
                  icon={Tags}
                />
                <QuickLink
                  href="/dashboard/admin/messages"
                  title="Contact Messages"
                  description="Review customer inquiries"
                  icon={MessageSquare}
                />
                <QuickLink
                  href="/dashboard/admin/users?role=manager"
                  title="Managers"
                  description="Review catering manager accounts"
                  icon={BriefcaseBusiness}
                />
                <QuickLink
                  href="/dashboard/admin"
                  title="Dashboard Overview"
                  description="Return to platform statistics"
                  icon={LayoutDashboard}
                />
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}