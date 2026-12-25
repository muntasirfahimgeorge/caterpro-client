export const metadata = {
  title: "Page Not Found",
  description:
    "The page you requested could not be found. Explore CaterPro catering packages and services.",
  robots: {
    index: false,
    follow: true,
  },
};
import Link from "next/link";
import { ArrowLeft, Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#fafaf8] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[#e5e9e5] bg-white p-8 text-center shadow-sm sm:p-12">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-[#e9f3ed] text-[#176b45]">
          <SearchX size={40} />
        </span>

        <p className="mt-7 text-sm font-bold uppercase tracking-[0.2em] text-[#176b45]">
          Error 404
        </p>

        <h1 className="mt-3 text-3xl font-extrabold text-[#17251f]">
          Page Not Found
        </h1>

        <p className="mt-4 text-sm leading-7 text-gray-500">
          The page you are looking for does not exist, may have been
          moved, or is temporarily unavailable.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#105536]"
          >
            <Home size={17} />
            Back to Home
          </Link>

          <Link
            href="/packages"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#dfe6df] px-6 py-3.5 text-sm font-bold text-[#17251f] transition hover:bg-[#f0f5f1]"
          >
            <ArrowLeft size={17} />
            Browse Packages
          </Link>
        </div>
      </div>
    </main>
  );
}