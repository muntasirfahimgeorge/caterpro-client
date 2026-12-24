"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChefHat,
  ArrowLeft,
  ArrowRight,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

const DEFAULT_FILTERS = {
  search: "",
  categoryId: "",
  minPrice: "",
  maxPrice: "",
  sort: "newest",
};

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555244162-803834f70033?w=900&q=85";

function SectionHeading() {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#176b45]">
        Explore Our Collection
      </p>

      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#17251f] sm:text-5xl">
        Find the Perfect
        <span className="text-[#176b45]"> Catering Package</span>
      </h1>

      <p className="mt-5 leading-7 text-gray-500">
        Discover delicious catering packages for weddings, corporate
        gatherings, birthdays and every special occasion.
      </p>
    </div>
  );
}

function PackageCard({ packageItem }) {
  const imageUrl =
    packageItem.image || packageItem.images?.[0] || FALLBACK_IMAGE;

  const categoryName = packageItem.category?.name || "Catering Package";

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#e5e9e5] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-56 overflow-hidden bg-[#e9f3ed]">
        <Image
          src={imageUrl}
          alt={packageItem.name || "Catering package"}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-110"
          unoptimized
        />

        <span className="absolute left-4 top-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#176b45] shadow-sm">
          {categoryName}
        </span>
      </div>

      <div className="p-6">
        <h2 className="line-clamp-1 text-xl font-bold text-[#17251f]">
          {packageItem.name}
        </h2>

        <p className="mt-3 line-clamp-2 min-h-12 text-sm leading-6 text-gray-500">
          {packageItem.description || "Discover this catering package."}
        </p>

        <div className="mt-5 flex items-center gap-2 border-y border-[#e5e9e5] py-4 text-sm text-gray-500">
          <Users size={17} className="text-[#176b45]" />
          <span>Min. {packageItem.minGuests || "—"} guests</span>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-gray-400">Price per person</p>

            <p className="mt-1 text-xl font-extrabold text-[#176b45]">
              {packageItem.pricePerPerson !== undefined
                ? `৳${Number(packageItem.pricePerPerson).toLocaleString("en-BD")}`
                : "Contact for price"}
            </p>
          </div>

          <Link
            href={`/packages/${packageItem._id}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#176b45] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#105536]"
          >
            View Details
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

function LoadingCard() {
  return (
    <div className="animate-pulse overflow-hidden rounded-2xl border border-[#e5e9e5] bg-white">
      <div className="h-56 bg-gray-200" />

      <div className="space-y-4 p-6">
        <div className="h-5 w-3/4 rounded bg-gray-200" />
        <div className="h-4 w-full rounded bg-gray-100" />
        <div className="h-4 w-2/3 rounded bg-gray-100" />
        <div className="h-10 rounded bg-gray-100" />
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-20 bg-[#14271e] text-white">
      <div className="container-width flex flex-col items-center justify-between gap-4 py-10 text-center sm:flex-row sm:text-left">
        <div>
          <p className="text-xl font-extrabold">CaterPro</p>
          <p className="mt-2 text-sm text-gray-300">
            Your complete catering service management platform.
          </p>
        </div>

        <p className="text-xs text-gray-400">
          © {new Date().getFullYear()} CaterPro. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function PackagesPage() {
  const [packages, setPackages] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(true);

  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const requestId = useRef(0);

  useEffect(() => {
    let isMounted = true;

    const loadCategories = async () => {
      try {
        const result = await apiRequest("/api/categories");

        if (isMounted) {
          setCategories(result.data || []);
        }
      } catch (requestError) {
        if (isMounted) {
          toast.error(
            requestError.message || "Unable to load categories."
          );
        }
      } finally {
        if (isMounted) {
          setCategoryLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      isMounted = false;
    };
  }, []);

  const loadPackages = useCallback(
    async (page = 1, currentFilters = filters) => {
      const currentRequest = ++requestId.current;

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        if (currentFilters.search.trim()) {
          params.set("search", currentFilters.search.trim());
        }

        if (currentFilters.categoryId) {
          params.set("categoryId", currentFilters.categoryId);
        }

        if (currentFilters.minPrice !== "") {
          params.set("minPrice", currentFilters.minPrice);
        }

        if (currentFilters.maxPrice !== "") {
          params.set("maxPrice", currentFilters.maxPrice);
        }

        params.set("sort", currentFilters.sort);
        params.set("page", String(page));
        params.set("limit", "8");

        const result = await apiRequest(
          `/api/packages?${params.toString()}`
        );

        if (currentRequest !== requestId.current) {
          return;
        }

        setPackages(result.data || []);
        setPagination(result.pagination);
      } catch (requestError) {
        if (currentRequest !== requestId.current) {
          return;
        }

        setPackages([]);
        setError(requestError.message);
        toast.error(requestError.message);
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    },
    [filters]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      loadPackages(1, filters);
    }, 350);

    return () => clearTimeout(timeout);
  }, [filters, loadPackages]);

  const handleFilterChange = (name, value) => {
    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleClearFilters = () => {
    setFilters(DEFAULT_FILTERS);
  };

  const handlePageChange = (nextPage) => {
    loadPackages(nextPage, filters);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const hasActiveFilters =
    filters.search ||
    filters.categoryId ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.sort !== "newest";

  return (
    <>

      <main>
        <section className="bg-[#e9f3ed] py-16 sm:py-20">
          <div className="container-width">
            <SectionHeading />
          </div>
        </section>

        <section className="container-width py-14">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-2xl font-bold text-[#17251f]">
                Explore Packages
              </p>

              <p className="mt-2 text-sm text-gray-500">
                {pagination.total} available packages found
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm text-gray-500">
              <SlidersHorizontal size={18} />
              Find what suits your event
            </div>
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl border border-[#e5e9e5] bg-white p-5 shadow-sm md:grid-cols-2 lg:grid-cols-5">
            <div className="relative md:col-span-2 lg:col-span-2">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="search"
                placeholder="Search package by name..."
                value={filters.search}
                onChange={(event) =>
                  handleFilterChange("search", event.target.value)
                }
                className="w-full rounded-xl border border-[#e5e9e5] py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10"
              />
            </div>

            <div>
              <select
                value={filters.categoryId}
                onChange={(event) =>
                  handleFilterChange("categoryId", event.target.value)
                }
                disabled={categoryLoading}
                className="w-full rounded-xl border border-[#e5e9e5] bg-white px-4 py-3.5 text-sm text-gray-600 outline-none focus:border-[#176b45] disabled:cursor-wait disabled:bg-gray-50"
              >
                <option value="">
                  {categoryLoading ? "Loading Categories..." : "All Categories"}
                </option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <select
                value={filters.sort}
                onChange={(event) =>
                  handleFilterChange("sort", event.target.value)
                }
                className="w-full rounded-xl border border-[#e5e9e5] bg-white px-4 py-3.5 text-sm text-gray-600 outline-none focus:border-[#176b45]"
              >
                <option value="newest">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                placeholder="Min ৳"
                value={filters.minPrice}
                onChange={(event) =>
                  handleFilterChange("minPrice", event.target.value)
                }
                className="min-w-0 w-1/2 rounded-xl border border-[#e5e9e5] px-3 py-3.5 text-sm outline-none focus:border-[#176b45]"
              />

              <input
                type="number"
                min="0"
                placeholder="Max ৳"
                value={filters.maxPrice}
                onChange={(event) =>
                  handleFilterChange("maxPrice", event.target.value)
                }
                className="min-w-0 w-1/2 rounded-xl border border-[#e5e9e5] px-3 py-3.5 text-sm outline-none focus:border-[#176b45]"
              />
            </div>

            <div className="flex items-center justify-between gap-3 md:col-span-2 lg:col-span-5">
              <p className="text-xs text-gray-400">
                Filter packages by your preferences.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                disabled={!hasActiveFilters}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#176b45] transition hover:bg-[#e9f3ed] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <X size={16} />
                Clear Filters
              </button>
            </div>
          </div>

          {loading ? (
            <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <LoadingCard key={index} />
              ))}
            </div>
          ) : error ? (
            <div className="mt-12 rounded-2xl border border-red-200 bg-red-50 px-6 py-12 text-center">
              <h2 className="text-xl font-bold text-red-700">
                Unable to load packages
              </h2>

              <p className="mt-3 text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={() => loadPackages(1, filters)}
                className="mt-6 rounded-xl bg-[#176b45] px-6 py-3 text-sm font-semibold text-white hover:bg-[#105536]"
              >
                Try Again
              </button>
            </div>
          ) : packages.length === 0 ? (
            <div className="mt-12 rounded-2xl border border-dashed border-[#d7e2da] bg-[#fafaf8] px-6 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e9f3ed] text-[#176b45]">
                <ChefHat size={30} />
              </div>

              <h2 className="mt-5 text-2xl font-bold text-[#17251f]">
                No Packages Found
              </h2>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-gray-500">
                There are currently no packages matching your search.
                Please try different filters or check back later.
              </p>

              <button
                type="button"
                onClick={handleClearFilters}
                className="mt-7 rounded-xl bg-[#176b45] px-6 py-3 text-sm font-semibold text-white hover:bg-[#105536]"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {packages.map((packageItem) => (
                  <PackageCard
                    key={packageItem._id}
                    packageItem={packageItem}
                  />
                ))}
              </div>

              {pagination.totalPages > 1 && (
                <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    disabled={!pagination.hasPrevPage || loading}
                    onClick={() =>
                      handlePageChange(pagination.page - 1)
                    }
                    className="flex items-center gap-2 rounded-xl border border-[#e5e9e5] px-4 py-3 text-sm font-semibold text-[#17251f] transition hover:bg-[#e9f3ed] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ArrowLeft size={16} />
                    Previous
                  </button>

                  <span className="rounded-xl bg-[#e9f3ed] px-5 py-3 text-sm font-bold text-[#176b45]">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={!pagination.hasNextPage || loading}
                    onClick={() =>
                      handlePageChange(pagination.page + 1)
                    }
                    className="flex items-center gap-2 rounded-xl border border-[#e5e9e5] px-4 py-3 text-sm font-semibold text-[#17251f] transition hover:bg-[#e9f3ed] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}