import Link from "next/link";
import { ArrowRight, HeartHandshake, ShieldCheck, Sparkles, UtensilsCrossed } from "lucide-react";

const values = [
  {
    icon: HeartHandshake,
    title: "Customer First",
    description: "We focus on making every customer's catering experience simple, convenient, and enjoyable.",
  },
  {
    icon: ShieldCheck,
    title: "Trusted Service",
    description: "Transparent package pricing and organized booking management help customers plan with confidence.",
  },
  {
    icon: Sparkles,
    title: "Quality Experience",
    description: "We bring customers and catering professionals together through a modern platform.",
  },
];

export const metadata = {
  title: "About Us",
  description: "Learn about CaterPro and our approach to smarter catering management.",
};

export default function AboutPage() {
  return (
    <main className="bg-white">
      <section className="bg-[#12372a] px-6 py-24 text-white">
        <div className="container-width mx-auto max-w-4xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-[#c9e8d4]">
            <UtensilsCrossed size={16} />
            About CaterPro
          </span>
          <h1 className="mt-7 text-4xl font-bold leading-tight md:text-6xl">
            Making Every Event
            <span className="block text-[#b8e0c5]">Worth Remembering</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-white/75 md:text-lg">
            CaterPro is a catering service management platform designed to
            connect customers with catering professionals and make event
            planning easier.
          </p>
        </div>
      </section>

      <section className="container-width mx-auto grid gap-12 px-6 py-20 md:grid-cols-2 md:items-center">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#36845c]">
            Who We Are
          </p>
          <h2 className="mt-4 text-3xl font-bold text-[#18392d] md:text-4xl">
            A simpler way to plan catering
          </h2>
          <p className="mt-6 leading-8 text-gray-600">
            Planning an event involves many decisions. Finding a suitable
            catering package and managing bookings should not make the process
            harder. CaterPro brings these activities together in one place.
          </p>
          <p className="mt-4 leading-8 text-gray-600">
            Customers can explore packages, review menus, and submit booking
            requests. Catering managers can organize their packages and manage
            event progress through their dashboard.
          </p>
          <Link
            href="/packages"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#1d513b] px-6 py-3 font-semibold text-white transition hover:bg-[#12372a]"
          >
            Explore Packages <ArrowRight size={18} />
          </Link>
        </div>

        <div className="rounded-3xl bg-[#f0f6f1] p-10">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1d513b] text-white">
            <UtensilsCrossed size={30} />
          </div>
          <h3 className="mt-7 text-2xl font-bold text-[#18392d]">
            One platform, better coordination
          </h3>
          <p className="mt-4 leading-8 text-gray-600">
            From discovering catering packages to tracking event progress,
            CaterPro helps customers, managers, and administrators stay
            organized.
          </p>
        </div>
      </section>

      <section className="bg-[#f7faf7] px-6 py-20">
        <div className="container-width mx-auto">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#36845c]">
              What Matters to Us
            </p>
            <h2 className="mt-4 text-3xl font-bold text-[#18392d] md:text-4xl">
              Our Core Values
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;

              return (
                <article
                  key={value.title}
                  className="rounded-2xl border border-[#e5ece6] bg-white p-8"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf4ec] text-[#1d513b]">
                    <Icon size={24} />
                  </div>
                  <h3 className="mt-6 text-xl font-bold text-[#18392d]">
                    {value.title}
                  </h3>
                  <p className="mt-3 leading-7 text-gray-600">
                    {value.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}