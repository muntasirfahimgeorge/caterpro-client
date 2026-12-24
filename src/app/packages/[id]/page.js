"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Users,
  Utensils,
  Loader2,
  Package,
  ShieldCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

export default function PackageDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const packageId = params.id;
  const { data: session, isPending } = useSession();

  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const loadPackage = async () => {
      try {
        const result = await apiRequest(`/api/packages/${packageId}`);

        if (active) {
          setPackageData(result.data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load package details.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (packageId) {
      loadPackage();
    }

    return () => {
      active = false;
    };
  }, [packageId]);

  const handleBooking = () => {
    if (isPending) {
      toast.error("Please wait while your account loads.");
      return;
    }

    if (!session?.user) {
      toast.error("Please log in to book this package.");
      router.push(`/login?redirect=/packages/${packageId}`);
      return;
    }

    if (session.user.role !== "customer") {
      toast.error("Only customers can book catering packages.");
      return;
    }

    router.push(`/booking/${packageId}`);
  };

  if (loading) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f7f9f7]">
        <div className="text-center">
          <Loader2 size={38} className="mx-auto animate-spin text-primary" />
          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading package details...
          </p>
        </div>
      </main>
    );
  }

  if (error || !packageData) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f7f9f7] px-5">
        <div className="max-w-md text-center">
          <Package size={48} className="mx-auto text-gray-300" />
          <h1 className="mt-5 text-2xl font-bold text-gray-900">
            Package Not Found
          </h1>
          <p className="mt-2 text-gray-500">
            {error || "This package is unavailable or may have been removed."}
          </p>
          <Link
            href="/packages"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-dark"
          >
            <ArrowLeft size={17} />
            Browse Packages
          </Link>
        </div>
      </main>
    );
  }

  const price = Number(packageData.pricePerPerson || 0);
  const menuItems = packageData.menuItems || [];
  const manager = packageData.manager || {};
  const managerInfo = packageData.managerInfo || {};

  const managerName =
    manager.businessName ||
    managerInfo.businessName ||
    "Catering Service Provider";

  const managerPhone = manager.phone || managerInfo.phone || "";
  const managerAddress = manager.address || managerInfo.address || "";

  const galleryImages = (packageData.images || []).filter(
    (image) => image && image !== packageData.image
  );

  return (
    <main className="min-h-screen bg-[#f7f9f7] pb-16">
      <div className="container-width pt-8">
        <Link
          href="/packages"
          className="inline-flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-primary"
        >
          <ArrowLeft size={17} />
          Back to Packages
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-[1.5fr_0.8fr]">
          <div>
            <div className="relative h-[280px] overflow-hidden rounded-2xl bg-secondary sm:h-[420px]">
              {packageData.image ? (
                <Image
                  src={packageData.image}
                  alt={packageData.name}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 65vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Utensils size={70} className="text-primary/40" />
                </div>
              )}

              <div className="absolute left-5 top-5">
                <span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-primary shadow-sm">
                  {packageData.category?.name || "Catering Package"}
                </span>
              </div>
            </div>

            {galleryImages.length > 0 && (
              <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {galleryImages.slice(0, 4).map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="relative h-24 overflow-hidden rounded-xl bg-secondary"
                  >
                    <Image
                      src={image}
                      alt={`${packageData.name} image ${index + 1}`}
                      fill
                      unoptimized
                      sizes="25vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            )}

            <section className="mt-8">
              <p className="text-sm font-bold uppercase tracking-wider text-primary">
                {packageData.category?.name || "Catering"}
              </p>

              <h1 className="mt-2 text-3xl font-bold leading-tight text-[#17251f] sm:text-4xl">
                {packageData.name}
              </h1>

              <p className="mt-5 whitespace-pre-line text-base leading-8 text-gray-600">
                {packageData.description}
              </p>
            </section>

            <section className="mt-10 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-secondary">
                  <Utensils size={22} className="text-primary" />
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900">
                    What&apos;s Included
                  </h2>
                  <p className="text-sm text-gray-500">
                    Delicious menu items included in this package.
                  </p>
                </div>
              </div>

              {menuItems.length > 0 ? (
                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  {menuItems.map((item, index) => (
                    <div
                      key={`${item.name}-${index}`}
                      className="rounded-xl border border-gray-100 bg-[#fafbf9] p-4"
                    >
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          size={19}
                          className="mt-0.5 shrink-0 text-primary"
                        />

                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {item.name}
                          </h3>

                          {item.category && (
                            <p className="mt-1 text-xs font-semibold text-primary">
                              {item.category}
                            </p>
                          )}

                          {item.description && (
                            <p className="mt-2 text-sm leading-6 text-gray-500">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-6 text-sm text-gray-500">
                  Menu information is not available.
                </p>
              )}
            </section>

            {packageData.additionalInfo && (
              <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-6">
                <h2 className="text-lg font-bold text-gray-900">
                  Additional Information
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-600">
                  {packageData.additionalInfo}
                </p>
              </section>
            )}

            <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-6">
              <h2 className="text-xl font-bold text-gray-900">
                Catering Service Provider
              </h2>

              <div className="mt-5 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary">
                  <Utensils size={23} className="text-primary" />
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-gray-900">
                    {managerName}
                  </h3>

                  {managerPhone && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <Phone size={15} />
                      {managerPhone}
                    </p>
                  )}

                  {managerAddress && (
                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <MapPin size={15} />
                      {managerAddress}
                    </p>
                  )}

                  {!managerPhone && !managerAddress && (
                    <p className="mt-1 text-sm text-gray-500">
                      Professional catering service provider.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </div>

          <aside className="h-fit lg:sticky lg:top-8">
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-7">
              <p className="text-sm font-semibold text-gray-500">
                Package Price
              </p>

              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-4xl font-bold text-primary">
                  ৳{price.toLocaleString("en-BD")}
                </span>
                <span className="text-sm text-gray-500">/ person</span>
              </div>

              <div className="my-6 border-t border-gray-100" />

              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                    <Users size={19} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Minimum Guests</p>
                    <p className="font-bold text-gray-900">
                      {packageData.minGuests || 1} People
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                    <Utensils size={19} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Menu Items</p>
                    <p className="font-bold text-gray-900">
                      {menuItems.length} Dishes
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                    <Clock size={19} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Pricing</p>
                    <p className="font-bold text-gray-900">
                      Fixed Per Person
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleBooking}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-4 text-sm font-bold text-white transition hover:bg-primary-dark"
              >
                Book This Package
                <ArrowRight size={18} />
              </button>

              <p className="mt-4 text-center text-xs leading-5 text-gray-500">
                Final booking price is calculated using the number of guests.
              </p>

              <div className="mt-6 rounded-xl bg-secondary/70 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={20}
                    className="mt-0.5 shrink-0 text-primary"
                  />
                  <p className="text-xs leading-5 text-gray-600">
                    Secure booking with transparent fixed pricing. Payment is
                    requested only after event completion.
                  </p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}