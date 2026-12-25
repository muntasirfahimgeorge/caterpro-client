"use client";

import Link from "next/link";

export default function Error({ error, reset }) {
  return (
    <main
      className="flex min-h-[60vh] items-center justify-center px-4 py-12"
      role="alert"
    >
      <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-2xl font-bold text-red-600">
          !
        </div>

        <h2 className="text-2xl font-bold text-gray-900">
          Something went wrong
        </h2>

        <p className="mt-3 text-sm leading-6 text-gray-600">
          We could not load this page. Please try again or return to the
          homepage.
        </p>

        {error?.digest && (
          <p className="mt-3 text-xs text-gray-400">
            Error reference: {error.digest}
          </p>
        )}

        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
          >
            Try Again
          </button>

          <Link
            href="/"
            className="rounded-lg border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}