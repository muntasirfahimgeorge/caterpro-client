import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  Clock3,
  HeartHandshake,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
  Wallet,
  Users,
  Package,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000";

const fallbackImage =
  "https://images.unsplash.com/photo-1555244162-803834f70033?w=1000&q=85";

const categories = [
  {
    name: "Wedding Catering",
    description: "Make your special day unforgettable with elegant dining.",
    image:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=85",
  },
  {
    name: "Corporate Events",
    description: "Professional catering for meetings and business events.",
    image:
      "https://images.unsplash.com/photo-1511578314322-379afb476865?w=800&q=85",
  },
  {
    name: "Birthday Parties",
    description: "Celebrate memorable moments with delicious food.",
    image:
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=85",
  },
  {
    name: "Private Events",
    description: "Thoughtful menus for your personal celebrations.",
    image:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=800&q=85",
  },
];

const benefits = [
  {
    icon: ShieldCheck,
    title: "Trusted Professionals",
    description:
      "Work with experienced catering managers who care about every detail of your event.",
  },
  {
    icon: Wallet,
    title: "Transparent Pricing",
    description:
      "Know your package price per person before you book. No hidden quotation surprises.",
  },
  {
    icon: Clock3,
    title: "Easy Booking",
    description:
      "Explore packages, submit your event details and follow your booking status online.",
  },
  {
    icon: HeartHandshake,
    title: "Reliable Service",
    description:
      "Stay informed as your event moves from confirmation to preparation and completion.",
  },
];

const steps = [
  {
    number: "01",
    title: "Explore Packages",
    description:
      "Browse catering packages and find the perfect menu for your occasion.",
    icon: UtensilsCrossed,
  },
  {
    number: "02",
    title: "Book Your Event",
    description:
      "Choose your event date, guest count and location to submit a booking.",
    icon: CalendarDays,
  },
  {
    number: "03",
    title: "Enjoy Your Event",
    description:
      "Track your booking progress and let the catering team handle the details.",
    icon: Sparkles,
  },
];

async function getFeaturedPackages() {
  try {
    const response = await fetch(
      `${API_URL}/api/packages?limit=4&page=1`,
      {
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return [];
    }

    const result = await response.json();

    if (!result.success || !Array.isArray(result.data)) {
      return [];
    }

    return result.data.slice(0, 4);
  } catch {
    return [];
  }
}

function getPackageImage(image) {
  if (!image) {
    return fallbackImage;
  }

  try {
    const parsed = new URL(image);

    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return fallbackImage;
    }

    if (
      parsed.hostname === "share.google" ||
      parsed.pathname.includes("/search/")
    ) {
      return fallbackImage;
    }

    return image;
  } catch {
    return fallbackImage;
  }
}

function formatPrice(price) {
  return new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);
}

function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#14271e]">
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1555244162-803834f70033?w=2000&q=90')",
        }}
      />

      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#10241a]/95 via-[#10241a]/80 to-[#10241a]/35" />

      <div className="container-width flex min-h-[620px] items-center py-24">
        <div className="max-w-2xl">
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur">
            <Sparkles size={16} className="text-[#a8e2bc]" />
            Your Event, Our Passion
          </div>

          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-7xl">
            Make Every
            <span className="block text-[#a8e2bc]">Occasion</span>
            Unforgettable.
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-gray-200 sm:text-lg">
            Discover exceptional catering packages, organize your events and
            enjoy delicious moments with CaterPro. Your perfect event starts
            with the perfect menu.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <Link
              href="/packages"
              className="inline-flex items-center gap-2 rounded-xl bg-[#176b45] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#218357]"
            >
              Explore Packages
              <ArrowRight size={18} />
            </Link>

            <Link
              href="/about"
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 px-7 py-4 text-sm font-bold text-white transition hover:bg-white/10"
            >
              Discover CaterPro
              <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="mt-12 flex flex-wrap gap-8 text-white">
            <div>
              <p className="text-2xl font-extrabold">Easy</p>
              <p className="mt-1 text-xs text-gray-300">Online Booking</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold">Clear</p>
              <p className="mt-1 text-xs text-gray-300">Package Pricing</p>
            </div>
            <div>
              <p className="text-2xl font-extrabold">Reliable</p>
              <p className="mt-1 text-xs text-gray-300">Event Management</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function FeaturedPackagesSection({ packages }) {
  return (
    <section className="container-width py-24">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#176b45]">
            Handpicked for You
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#17251f] sm:text-4xl">
            Featured Catering
            <span className="text-[#176b45]"> Packages</span>
          </h2>
          <p className="mt-4 leading-7 text-gray-500">
            Explore our available catering packages and find the perfect menu
            for your next celebration.
          </p>
        </div>

        <Link
          href="/packages"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#176b45] hover:underline"
        >
          View All Packages
          <ArrowRight size={17} />
        </Link>
      </div>

      {packages.length > 0 ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {packages.map((item) => (
            <Link
              href={`/packages/${item._id}`}
              key={item._id}
              className="group overflow-hidden rounded-2xl border border-[#e5e9e5] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-52 overflow-hidden bg-[#e9f3ed]">
                <div
                  className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-110"
                  style={{
                    backgroundImage: `url("${getPackageImage(item.image)}")`,
                  }}
                />

                <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#176b45] shadow-sm">
                  {item.category?.name || "Catering"}
                </span>
              </div>

              <div className="p-5">
                <h3 className="truncate text-lg font-bold text-[#17251f] transition group-hover:text-[#176b45]">
                  {item.name}
                </h3>

                <p className="mt-2 min-h-[48px] text-sm leading-6 text-gray-500">
                  {item.description || "Discover this catering package."}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-[#edf0ed] pt-4">
                  <div>
                    <p className="text-xs text-gray-500">Price per person</p>
                    <p className="mt-1 text-xl font-extrabold text-[#176b45]">
                      ৳{formatPrice(item.pricePerPerson)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-gray-500">Minimum guests</p>
                    <p className="mt-1 flex items-center justify-end gap-1 text-sm font-bold text-[#17251f]">
                      <Users size={15} />
                      {item.minGuests || 1}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-xl bg-[#f0f5f1] px-4 py-3 text-sm font-bold text-[#176b45] transition group-hover:bg-[#176b45] group-hover:text-white">
                  View Package Details
                  <ArrowRight size={17} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-dashed border-[#d5e3d8] bg-[#f7faf7] px-6 py-16 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e9f3ed] text-[#176b45]">
            <Package size={30} />
          </span>
          <h3 className="mt-5 text-xl font-bold text-[#17251f]">
            No Featured Packages Yet
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-gray-500">
            Our catering packages will appear here once they are available.
            Explore all packages to discover more.
          </p>
          <Link
            href="/packages"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#176b45] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#105536]"
          >
            Browse Packages
            <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </section>
  );
}

function CategoriesSection() {
  return (
    <section className="container-width py-24">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#176b45]">
            Explore Our Collection
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#17251f] sm:text-4xl">
            Catering for Every
            <span className="text-[#176b45]"> Occasion</span>
          </h2>
          <p className="mt-4 leading-7 text-gray-500">
            From intimate celebrations to grand gatherings, discover catering
            options designed around your special moments.
          </p>
        </div>

        <Link
          href="/packages"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#176b45] hover:underline"
        >
          View All Packages
          <ArrowRight size={17} />
        </Link>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link
            href="/packages"
            key={category.name}
            className="group overflow-hidden rounded-2xl border border-[#e5e9e5] bg-white transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div
              className="h-52 bg-cover bg-center transition duration-500 group-hover:scale-105"
              style={{ backgroundImage: `url("${category.image}")` }}
            />

            <div className="p-5">
              <h3 className="text-lg font-bold text-[#17251f]">
                {category.name}
              </h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                {category.description}
              </p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#176b45]">
                Explore
                <ArrowRight size={16} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function HowItWorksSection() {
  return (
    <section className="bg-[#f0f5f1] py-24">
      <div className="container-width">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#176b45]">
            Simple Process
          </p>
          <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#17251f] sm:text-4xl">
            Plan Your Event in Three Steps
          </h2>
          <p className="mt-4 leading-7 text-gray-500">
            Booking your next catering experience is simple and convenient.
          </p>
        </div>

        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <div
                key={step.number}
                className="rounded-2xl border border-[#e1e9e2] bg-white p-8"
              >
                <div className="flex items-center justify-between">
                  <span className="text-4xl font-extrabold text-[#d5e8db]">
                    {step.number}
                  </span>
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e9f3ed] text-[#176b45]">
                    <Icon size={24} />
                  </span>
                </div>
                <h3 className="mt-7 text-xl font-bold text-[#17251f]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {step.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function BenefitsSection() {
  return (
    <section className="container-width py-24">
      <div className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#176b45]">
            Why CaterPro
          </p>
          <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#17251f] sm:text-4xl">
            Everything You Need for a
            <span className="text-[#176b45]"> Perfect Event</span>
          </h2>
          <p className="mt-5 leading-8 text-gray-500">
            CaterPro brings customers and catering professionals together in
            one convenient platform. Explore fixed-price packages, manage
            bookings and stay updated throughout your event journey.
          </p>

          <Link
            href="/packages"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#176b45] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#105536]"
          >
            Find Your Package
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="rounded-2xl border border-[#e5e9e5] bg-white p-6"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#e9f3ed] text-[#176b45]">
                  <Icon size={24} />
                </span>
                <h3 className="mt-5 font-bold text-[#17251f]">
                  {benefit.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {benefit.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TestimonialsSection() {
  const testimonials = [
    {
      name: "A Better Event Experience",
      role: "Simple Booking",
      quote:
        "Explore available catering packages, compare menus and submit event details from one convenient place.",
    },
    {
      name: "Stay in Control",
      role: "Booking Updates",
      quote:
        "Follow your booking status as the catering team confirms and prepares for your event.",
    },
    {
      name: "Clear from the Start",
      role: "Fixed Package Pricing",
      quote:
        "See package pricing per person and understand your estimated event cost before booking.",
    },
  ];

  return (
    <section className="bg-[#14271e] py-24">
      <div className="container-width">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#a8e2bc]">
            The CaterPro Experience
          </p>
          <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
            Designed Around Your Events
          </h2>
          <p className="mt-4 leading-7 text-gray-300">
            A smoother way to discover packages, organize bookings and manage
            catering services.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((item) => (
            <div
              key={item.name}
              className="rounded-2xl border border-white/10 bg-white/5 p-7"
            >
              <div className="flex gap-1 text-[#e9c46a]">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={16} fill="currentColor" />
                ))}
              </div>
              <p className="mt-6 text-lg font-bold text-white">{item.name}</p>
              <p className="mt-2 text-sm leading-7 text-gray-300">
                {item.quote}
              </p>
              <p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#a8e2bc]">
                {item.role}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PartnerSection() {
  return (
    <section className="container-width py-20">
      <div className="relative overflow-hidden rounded-3xl bg-[#e9f3ed] px-7 py-14 sm:px-14">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-[#176b45]">
            <ChefHat size={18} />
            For Catering Professionals
          </span>
          <h2 className="mt-4 text-3xl font-extrabold leading-tight text-[#17251f] sm:text-4xl">
            Grow Your Catering Business with CaterPro
          </h2>
          <p className="mt-4 leading-7 text-gray-600">
            Manage your packages, receive event booking requests and organize
            your catering operations from one platform.
          </p>
          <Link
            href="/contact"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#176b45] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#105536]"
          >
            Become a Partner
            <ArrowRight size={18} />
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-10 -top-16 hidden h-80 w-80 rounded-full border-[35px] border-white/50 lg:block" />
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#10241a] text-white">
      <div className="container-width grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="inline-flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#176b45]">
              <UtensilsCrossed size={22} />
            </span>
            <span className="text-2xl font-extrabold">
              Cater<span className="text-[#a8e2bc]">Pro</span>
            </span>
          </Link>
          <p className="mt-5 max-w-xs text-sm leading-7 text-gray-300">
            Discover catering packages, organize event bookings and make every
            occasion memorable with CaterPro.
          </p>
        </div>

        <div>
          <h3 className="font-bold">Explore</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-gray-300">
            <Link href="/" className="hover:text-white">Home</Link>
            <Link href="/packages" className="hover:text-white">Packages</Link>
            <Link href="/about" className="hover:text-white">About Us</Link>
            <Link href="/contact" className="hover:text-white">Contact</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold">Your Account</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-gray-300">
            <Link href="/login" className="hover:text-white">Sign In</Link>
            <Link href="/register" className="hover:text-white">Create Account</Link>
            <Link href="/packages" className="hover:text-white">Browse Packages</Link>
          </div>
        </div>

        <div>
          <h3 className="font-bold">Our Promise</h3>
          <div className="mt-5 flex flex-col gap-3 text-sm text-gray-300">
            <span className="flex items-center gap-2"><CheckCircle2 size={16} /> Transparent pricing</span>
            <span className="flex items-center gap-2"><CheckCircle2 size={16} /> Easy online booking</span>
            <span className="flex items-center gap-2"><CheckCircle2 size={16} /> Organized event updates</span>
            <span className="flex items-center gap-2"><CheckCircle2 size={16} /> Professional service</span>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-width flex flex-col justify-between gap-3 py-6 text-xs text-gray-400 sm:flex-row">
          <p>© {new Date().getFullYear()} CaterPro. All rights reserved.</p>
          <p>Made for memorable moments.</p>
        </div>
      </div>
    </footer>
  );
}

export default async function HomePage() {
  const featuredPackages = await getFeaturedPackages();

  return (
    <>
      <main>
        <HeroSection />
        <FeaturedPackagesSection packages={featuredPackages} />
        <CategoriesSection />
        <HowItWorksSection />
        <BenefitsSection />
        <TestimonialsSection />
        <PartnerSection />
      </main>
      <Footer />
    </>
  );
}