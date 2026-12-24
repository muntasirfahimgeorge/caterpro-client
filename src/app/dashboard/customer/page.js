"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, CalendarDays,
  Clock3,
  CheckCircle2,
  CreditCard,
  Package,
  ArrowRight,
  UserRound,
  LayoutDashboard,
  LoaderCircle,
  AlertCircle,
  Receipt, } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const stats = [
  {
    title: "Total Bookings",
    value: "0",
    description: "All your event bookings",
    icon: CalendarDays,
  },
  {
    title: "Pending Bookings",
    value: "0",
    description: "Waiting for confirmation",
    icon: Clock3,
  },
  {
    title: "Completed Events",
    value: "0",
    description: "Successfully completed",
    icon: CheckCircle2,
  },
  {
    title: "Total Payments",
    value: "৳0",
    description: "Your completed payments",
    icon: CreditCard,
  },
];

export default function CustomerDashboard() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [bookings, setBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingError, setBookingError] = useState("");
  const [payingBookingId, setPayingBookingId] = useState("");

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "customer") {
      if (session.user.role === "admin") {
        router.replace("/dashboard/admin");
      } else if (session.user.role === "manager") {
        router.replace("/dashboard/manager");
      } else {
        router.replace("/login");
      }
    }
  }, [isPending, session, router]);

  useEffect(() => {
    if (isPending || !session?.user || session.user.role !== "customer") {
      return;
    }

    let active = true;

    const loadBookings = async () => {
      try {
        setLoadingBookings(true);
        setBookingError("");

        const result = await apiRequest("/api/bookings/my");

        if (active) {
          setBookings(result.data || []);
        }
      } catch (error) {
        if (active) {
          setBookingError(error.message);
        }
      } finally {
        if (active) {
          setLoadingBookings(false);
        }
      }
    };

    const timer = window.setTimeout(loadBookings, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [isPending, session]);

  const handlePayNow = async (bookingId) => {
    if (payingBookingId) return;

    try {
      setPayingBookingId(bookingId);

      const result = await apiRequest("/api/payments/initiate", {
        method: "POST",
        body: JSON.stringify({ bookingId }),
      });

      const gatewayUrl = result.data?.gatewayUrl;

      if (!gatewayUrl) {
        throw new Error("Payment gateway URL was not received.");
      }

      window.location.assign(gatewayUrl);
    } catch (error) {
      toast.error(error.message || "Unable to start payment.");
      setPayingBookingId("");
    }
  };

  const user = session?.user;

  const bookingStats = [
    {
      ...stats[0],
      value: bookings.length.toString(),
    },
    {
      ...stats[1],
      value: bookings.filter(
        (booking) => booking.status === "pending"
      ).length.toString(),
    },
    {
      ...stats[2],
      value: bookings.filter(
        (booking) => booking.status === "completed"
      ).length.toString(),
    },
    {
      ...stats[3],
      value: `৳${bookings
        .filter((booking) => booking.paymentStatus === "paid")
        .reduce(
          (total, booking) => total + (Number(booking.totalAmount) || 0),
          0
        )
        .toLocaleString("en-BD")}`,
    },
  ];

  if (isPending || !user || user.role !== "customer") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fafaf8]">
        <LoaderCircle className="animate-spin text-[#176b45]" size={36} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafaf8]">
      <div className="container-width py-10">
        <div className="mb-9">
          <p className="mb-2 text-sm font-semibold text-[#176b45]">
            <LayoutDashboard size={15} className="mr-1 inline" />
            CUSTOMER DASHBOARD
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-[#17251f] sm:text-4xl">
            Welcome back, {user.name?.split(" ")[0]}!
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your event bookings and keep track of your catering
            reservations.
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {bookingStats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#e5e9e5] bg-white p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e9f3ed] text-[#176b45]">
                    <Icon size={21} />
                  </span>
                  <span className="text-2xl font-bold text-[#17251f]">
                    {item.value}
                  </span>
                </div>

                <h2 className="text-sm font-semibold text-[#17251f]">
                  {item.title}
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </section>

        <section id="bookings" className="mt-8 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-[#e5e9e5] bg-white p-6 lg:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#17251f]">
                  Recent Bookings
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Your latest catering reservations
                </p>
              </div>

              <CalendarDays className="text-[#176b45]" size={22} />
            </div>

            {loadingBookings ? (
              <div className="flex justify-center py-12">
                <LoaderCircle
                  className="animate-spin text-[#176b45]"
                  size={28}
                />
              </div>
            ) : bookingError ? (
              <div className="rounded-xl bg-red-50 p-5 text-sm text-red-700">
                <AlertCircle className="mb-2" size={20} />
                {bookingError}
              </div>
            ) : bookings.length === 0 ? (
              <div className="rounded-xl bg-[#fafaf8] px-5 py-12 text-center">
                <Package
                  size={34}
                  className="mx-auto mb-3 text-gray-400"
                />
                <h3 className="font-semibold text-[#17251f]">
                  No bookings yet
                </h3>
                <p className="mt-2 text-sm text-gray-500">
                  Explore our catering packages and plan your next event.
                </p>
                <Link
                  href="/packages"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#176b45] px-5 py-3 text-sm font-semibold text-white hover:bg-[#105536]"
                >
                  Explore Packages
                  <ArrowRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {bookings.slice(0, 5).map((booking) => {
                  const canPay =
                    booking.status === "completed" &&
                    booking.paymentStatus === "unpaid";

                  const isPaid = booking.paymentStatus === "paid";
                  const isPaying = payingBookingId === booking._id;

                  return (
                    <div
                      key={booking._id}
                      className="flex flex-col gap-4 rounded-xl border border-[#e5e9e5] p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <h3 className="font-semibold text-[#17251f]">
                          {booking.packageName || "Catering Package"}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500">
                          {booking.eventDate
                            ? new Date(booking.eventDate).toLocaleDateString()
                            : "Date not available"}
                        </p>

                        <p className="mt-2 text-sm font-semibold text-[#17251f]">
                          ৳{Number(booking.totalAmount || 0).toLocaleString("en-BD")}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="rounded-full bg-[#e9f3ed] px-3 py-1 text-xs font-semibold capitalize text-[#176b45]">
                            {booking.status?.replaceAll("_", " ")}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                              isPaid
                                ? "bg-green-100 text-green-700"
                                : canPay
                                  ? "bg-orange-100 text-orange-700"
                                  : "bg-gray-100 text-gray-600"
                            }`}
                          >
                            {isPaid
                              ? "Paid"
                              : booking.paymentStatus || "Unpaid"}
                          </span>
                        </div>
                      </div>

                      {canPay && (
                        <button
                          type="button"
                          onClick={() => handlePayNow(booking._id)}
                          disabled={Boolean(payingBookingId)}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#176b45] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#105536] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {isPaying ? (
                            <>
                              <LoaderCircle
                                size={17}
                                className="animate-spin"
                              />
                              Starting...
                            </>
                          ) : (
                            <>
                              <CreditCard size={17} />
                              Pay Now
                            </>
                          )}
                        </button>
                      )}

                      {isPaid && (
                        <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-green-700">
                          <CheckCircle2 size={17} />
                          Payment Complete
                        </span>
                      )}

                      {booking.status === "completed" &&
                        !isPaid &&
                        booking.paymentStatus !== "unpaid" && (
                          <span className="text-xs font-medium text-gray-500">
                            Payment: {booking.paymentStatus || "Unpaid"}
                          </span>
                        )}
                    </div>
                  );
                })}
              </div>
            )}

            {!loadingBookings && bookings.length > 5 && (
              <p className="mt-4 text-center text-xs text-gray-500">
                Showing your 5 most recent bookings.
              </p>
            )}
          </div>

          <div className="rounded-2xl border border-[#e5e9e5] bg-white p-6">
            <h2 className="mb-5 text-lg font-bold text-[#17251f]">
              Quick Actions
            </h2>

            <div className="space-y-3">
              <Link
                href="/packages"
                className="flex items-center justify-between rounded-xl bg-[#e9f3ed] p-4 transition hover:bg-[#dcece1]"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#176b45]">
                  <Package size={19} />
                  Browse Packages
                </span>
                <ArrowRight size={17} className="text-[#176b45]" />
              </Link>

              <Link
                href="/packages"
                className="flex items-center justify-between rounded-xl border border-[#e5e9e5] p-4 transition hover:border-[#176b45]"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#17251f]">
                  <CalendarDays size={19} />
                  Book an Event
                </span>
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/dashboard/customer/notifications"
                className="flex items-center justify-between rounded-xl border border-[#e5e9e5] p-4 transition hover:border-[#176b45]"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#17251f]">
                  <Bell size={19} className="text-[#176b45]" />
                  Notifications
                </span>
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/dashboard/customer/payments"
                className="flex items-center justify-between rounded-xl border border-[#e5e9e5] p-4 transition hover:border-[#176b45]"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-[#17251f]">
                  <Receipt size={19} className="text-[#176b45]" />
                  Payment History
                </span>
                <ArrowRight size={17} />
              </Link>

              <Link
                href="/dashboard/customer/profile"
                className="flex items-center justify-between rounded-xl border border-[#e5e9e5] p-4 transition hover:border-[#176b45]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <UserRound size={19} className="shrink-0 text-[#176b45]" />
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#17251f]">
                      Account Profile
                    </span>
                    <span className="block truncate text-xs text-gray-500">
                      {user.email}
                    </span>
                  </span>
                </span>
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}