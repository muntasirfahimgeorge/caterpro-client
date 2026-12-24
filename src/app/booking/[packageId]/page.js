"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock3,
  MapPin,
  Phone,
  Users,
  UtensilsCrossed,
  Loader2,
  ShieldCheck,
  ClipboardCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const initialForm = {
  eventDate: "",
  eventTime: "",
  guestCount: "",
  eventAddress: "",
  contactPhone: "",
  specialInstructions: "",
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 0,
  }).format(amount || 0);

export default function BookingPage() {
  const params = useParams();
  const router = useRouter();
  const packageId = params.packageId;

  const { data: session, isPending: sessionLoading } = useSession();

  const [packageData, setPackageData] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    if (sessionLoading) return;

    if (!session) {
      router.replace(`/login?redirect=/booking/${packageId}`);
      return;
    }

    if (session.user?.role !== "customer") {
      router.replace("/dashboard");
      return;
    }

    let cancelled = false;

    const fetchPackage = async () => {
      try {
        const result = await apiRequest(`/api/packages/${packageId}`);

        if (!cancelled) {
          setPackageData(result.data);
        }
      } catch (error) {
        if (!cancelled) {
          setPageError(error.message || "Unable to load this package.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchPackage();

    return () => {
      cancelled = true;
    };
  }, [sessionLoading, session, packageId, router]);

  const guestCount = Number(form.guestCount) || 0;
  const minimumGuests = packageData?.minGuests || 1;

  const totalPrice = useMemo(() => {
    if (!packageData || guestCount <= 0) return 0;
    return packageData.pricePerPerson * guestCount;
  }, [packageData, guestCount]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!packageData) return;

    if (guestCount < minimumGuests) {
      toast.error(`Minimum ${minimumGuests} guests are required.`);
      return;
    }

    const selectedDate = new Date(form.eventDate);

    if (
      !form.eventDate ||
      Number.isNaN(selectedDate.getTime()) ||
      selectedDate <= new Date()
    ) {
      toast.error("Please select a future event date.");
      return;
    }

    if (!form.eventTime || !form.eventAddress.trim() || !form.contactPhone.trim()) {
      toast.error("Please complete all required fields.");
      return;
    }

    try {
      setSubmitting(true);

      await apiRequest("/api/bookings", {
        method: "POST",
        body: JSON.stringify({
          packageId,
          eventDate: selectedDate.toISOString(),
          eventTime: form.eventTime,
          guestCount,
          eventAddress: form.eventAddress.trim(),
          contactPhone: form.contactPhone.trim(),
          specialInstructions: form.specialInstructions.trim(),
        }),
      });

      toast.success("Booking request submitted successfully!");
      router.push("/dashboard/customer");
    } catch (error) {
      toast.error(error.message || "Unable to submit your booking.");
    } finally {
      setSubmitting(false);
    }
  };

  if (sessionLoading || loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fafaf8]">
        <div className="flex flex-col items-center gap-3 text-[#176b45]">
          <Loader2 className="h-9 w-9 animate-spin" />
          <p className="text-sm font-medium">Preparing your booking...</p>
        </div>
      </main>
    );
  }

  if (!session) return null;

  if (session.user?.role !== "customer") return null;

  if (pageError || !packageData) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#fafaf8] px-5">
        <div className="max-w-md rounded-3xl border border-[#e5e9e5] bg-white p-8 text-center">
          <ClipboardCheck className="mx-auto mb-4 h-12 w-12 text-[#176b45]" />
          <h1 className="text-2xl font-bold text-[#17251f]">
            Package unavailable
          </h1>
          <p className="mt-2 text-sm text-[#717b75]">
            {pageError || "This package could not be found."}
          </p>
          <Link
            href="/packages"
            className="mt-6 inline-flex rounded-xl bg-[#176b45] px-6 py-3 text-sm font-semibold text-white hover:bg-[#105536]"
          >
            Browse Packages
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#fafaf8] pb-16">
      <div className="border-b border-[#e5e9e5] bg-white">
        <div className="container-width py-5">
          <Link
            href={`/packages/${packageId}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] hover:text-[#105536]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Package
          </Link>
        </div>
      </div>

      <section className="container-width pt-10">
        <div className="mx-auto max-w-5xl">
          <div className="mb-8">
            <span className="rounded-full bg-[#e9f3ed] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#176b45]">
              Booking Request
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#17251f] sm:text-4xl">
              Book Your Event
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[#717b75] sm:text-base">
              Complete the details below to send your booking request to the
              catering manager.
            </p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <form
              onSubmit={handleSubmit}
              className="space-y-7 rounded-3xl border border-[#e5e9e5] bg-white p-5 shadow-sm sm:p-8"
            >
              <div>
                <h2 className="text-lg font-bold text-[#17251f]">
                  Event Information
                </h2>
                <p className="mt-1 text-sm text-[#717b75]">
                  Tell us when and where your event will take place.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="eventDate" className="mb-2 block text-sm font-semibold text-[#17251f]">
                    Event Date *
                  </label>
                  <div className="relative">
                    <CalendarDays className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#717b75]" />
                    <input
                      id="eventDate"
                      name="eventDate"
                      type="date"
                      value={form.eventDate}
                      onChange={updateField}
                      required
                      className="w-full rounded-xl border border-[#e5e9e5] bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="eventTime" className="mb-2 block text-sm font-semibold text-[#17251f]">
                    Event Time *
                  </label>
                  <div className="relative">
                    <Clock3 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#717b75]" />
                    <input
                      id="eventTime"
                      name="eventTime"
                      type="time"
                      value={form.eventTime}
                      onChange={updateField}
                      required
                      className="w-full rounded-xl border border-[#e5e9e5] bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="guestCount" className="mb-2 block text-sm font-semibold text-[#17251f]">
                  Number of Guests *
                </label>
                <div className="relative">
                  <Users className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#717b75]" />
                  <input
                    id="guestCount"
                    name="guestCount"
                    type="number"
                    min={minimumGuests}
                    max="10000"
                    step="1"
                    value={form.guestCount}
                    onChange={updateField}
                    placeholder={`Minimum ${minimumGuests} guests`}
                    required
                    className="w-full rounded-xl border border-[#e5e9e5] bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>
                <p className="mt-2 text-xs text-[#717b75]">
                  This package requires at least {minimumGuests} guests.
                </p>
              </div>

              <div>
                <label htmlFor="eventAddress" className="mb-2 block text-sm font-semibold text-[#17251f]">
                  Event Address *
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#717b75]" />
                  <textarea
                    id="eventAddress"
                    name="eventAddress"
                    rows={3}
                    maxLength={300}
                    value={form.eventAddress}
                    onChange={updateField}
                    placeholder="Enter the complete event venue address"
                    required
                    className="w-full resize-y rounded-xl border border-[#e5e9e5] bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contactPhone" className="mb-2 block text-sm font-semibold text-[#17251f]">
                  Contact Phone *
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#717b75]" />
                  <input
                    id="contactPhone"
                    name="contactPhone"
                    type="tel"
                    minLength={7}
                    maxLength={20}
                    value={form.contactPhone}
                    onChange={updateField}
                    placeholder="Your contact number"
                    required
                    className="w-full rounded-xl border border-[#e5e9e5] bg-white py-3 pl-10 pr-3 text-sm outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="specialInstructions" className="mb-2 block text-sm font-semibold text-[#17251f]">
                  Special Instructions
                  <span className="ml-2 font-normal text-[#717b75]">
                    (Optional)
                  </span>
                </label>
                <textarea
                  id="specialInstructions"
                  name="specialInstructions"
                  rows={4}
                  maxLength={1000}
                  value={form.specialInstructions}
                  onChange={updateField}
                  placeholder="Any additional requirements or instructions..."
                  className="w-full resize-y rounded-xl border border-[#e5e9e5] bg-white p-3 text-sm outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
                />
                <p className="mt-1 text-right text-xs text-[#717b75]">
                  {form.specialInstructions.length}/1000
                </p>
              </div>

              <div className="rounded-2xl bg-[#f2f7f3] p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#176b45]" />
                  <div>
                    <p className="text-sm font-bold text-[#17251f]">
                      Fixed Package Pricing
                    </p>
                    <p className="mt-1 text-xs leading-5 text-[#717b75]">
                      Your total is calculated using the package price per
                      person and your guest count. The manager cannot negotiate
                      or change this fixed package price.
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || guestCount < minimumGuests}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#176b45] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#105536] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Submitting Booking...
                  </>
                ) : (
                  <>
                    <ClipboardCheck className="h-5 w-5" />
                    Submit Booking Request
                  </>
                )}
              </button>
            </form>

            <aside className="h-fit space-y-5 lg:sticky lg:top-6">
              <div className="overflow-hidden rounded-3xl border border-[#e5e9e5] bg-white shadow-sm">
                <div className="relative h-48 bg-[#e9f3ed]">
                  {packageData.image ? (
                    <Image
                      src={packageData.image}
                      alt={packageData.name}
                      fill
                      unoptimized
                      sizes="(max-width: 1024px) 100vw, 360px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-[#176b45]">
                      <UtensilsCrossed className="h-12 w-12" />
                    </div>
                  )}
                </div>

                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#176b45]">
                    {packageData.category?.name || "Catering Package"}
                  </p>
                  <h2 className="mt-2 text-xl font-bold text-[#17251f]">
                    {packageData.name}
                  </h2>
                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-[#717b75]">
                    {packageData.description}
                  </p>

                  <div className="my-5 border-t border-[#e5e9e5]" />

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-[#717b75]">Price per person</span>
                    <span className="font-bold text-[#17251f]">
                      {formatPrice(packageData.pricePerPerson)}
                    </span>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-[#717b75]">Number of guests</span>
                    <span className="font-bold text-[#17251f]">
                      {guestCount || "—"}
                    </span>
                  </div>

                  <div className="my-5 border-t border-[#e5e9e5]" />

                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#17251f]">
                      Estimated Total
                    </span>
                    <span className="text-xl font-extrabold text-[#176b45]">
                      {formatPrice(totalPrice)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-5 text-[#717b75]">
                    Final booking amount is calculated and verified by the
                    server.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e5e9e5] bg-white p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e9f3ed] text-[#176b45]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#17251f]">
                      Secure Booking
                    </p>
                    <p className="mt-1 text-xs text-[#717b75]">
                      Your information stays protected.
                    </p>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </main>
  );
}