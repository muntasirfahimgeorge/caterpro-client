
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Utensils,
  Loader2,
  Save,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const emptyMenuItem = {
  name: "",
  description: "",
  category: "",
};

const initialForm = {
  name: "",
  description: "",
  categoryId: "",
  image: "",
  pricePerPerson: "",
  minGuests: "1",
  additionalInfo: "",
  menuItems: [{ ...emptyMenuItem }],
};

export default function NewPackagePage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const result = await apiRequest("/api/categories");
      setCategories(result.data || []);
    } catch (error) {
      toast.error(error.message || "Failed to load categories.");
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "manager") {
      router.replace("/dashboard/customer");
      return;
    }

    let active = true;

    apiRequest("/api/categories")
      .then((result) => {
        if (active) {
          setCategories(result.data || []);
        }
      })
      .catch((error) => {
        if (active) {
          toast.error(error.message || "Failed to load categories.");
        }
      })
      .finally(() => {
        if (active) {
          setLoadingCategories(false);
        }
      });

    return () => {
      active = false;
    };
  }, [session, isPending, router]);

  const updateField = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const updateMenuItem = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      menuItems: previous.menuItems.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }));
  };

  const addMenuItem = () => {
    if (form.menuItems.length >= 50) {
      toast.error("Maximum 50 menu items allowed.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      menuItems: [
        ...previous.menuItems,
        { ...emptyMenuItem },
      ],
    }));
  };

  const removeMenuItem = (index) => {
    if (form.menuItems.length <= 1) {
      toast.error("At least one menu item is required.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      menuItems: previous.menuItems.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    if (!form.categoryId) {
      toast.error("Please select a package category.");
      return;
    }

    if (form.description.trim().length < 20) {
      toast.error("Description must contain at least 20 characters.");
      return;
    }

    const price = Number(form.pricePerPerson);
    const minGuests = Number(form.minGuests);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Enter a valid price per person.");
      return;
    }

    if (
      !Number.isInteger(minGuests) ||
      minGuests < 1 ||
      minGuests > 10000
    ) {
      toast.error("Minimum guests must be between 1 and 10000.");
      return;
    }

    if (
      form.menuItems.some(
        (item) => item.name.trim().length < 2
      )
    ) {
      toast.error("Every menu item needs a name of at least 2 characters.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      categoryId: form.categoryId,
      image: form.image.trim(),
      pricePerPerson: price,
      minGuests,
      additionalInfo: form.additionalInfo.trim(),
      menuItems: form.menuItems.map((item) => ({
        name: item.name.trim(),
        description: item.description.trim(),
        category: item.category.trim(),
      })),
    };

    setSubmitting(true);

    try {
      const result = await apiRequest("/api/packages", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      toast.success(
        result.message || "Package created successfully!"
      );

      setForm(initialForm);

      router.push("/dashboard/manager/packages");
      router.refresh();
    } catch (error) {
      toast.error(error.message || "Failed to create package.");
    } finally {
      setSubmitting(false);
    }
  };

  if (
    isPending ||
    !session?.user ||
    session.user.role !== "manager"
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f9f7]">
        <Loader2 size={32} className="animate-spin text-primary" />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f9f7] py-10">
      <div className="container-width">
        <Link
          href="/dashboard/manager/packages"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-primary"
        >
          <ArrowLeft size={17} />
          Back to My Packages
        </Link>

        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-wider text-primary">
            Manager Workspace
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#17251f]">
            Create New Package
          </h1>

          <p className="mt-2 text-gray-500">
            Add your catering package, set its fixed price and build its menu.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <section className="space-y-5">
            <h2 className="text-lg font-bold text-gray-900">
              Basic Information
            </h2>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Package Name *
              </label>

              <input
                name="name"
                value={form.name}
                onChange={updateField}
                required
                minLength={3}
                maxLength={100}
                placeholder="e.g. Premium Wedding Catering"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-primary"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Package Description *
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={updateField}
                required
                minLength={20}
                maxLength={2000}
                rows={4}
                placeholder="Describe your catering package..."
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-primary"
              />
              <p className="mt-1 text-xs text-gray-400">
                Minimum 20 characters.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Category *
              </label>

              <select
                name="categoryId"
                value={form.categoryId}
                onChange={updateField}
                required
                disabled={loadingCategories}
                className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 outline-none focus:border-primary disabled:bg-gray-100"
              >
                <option value="">
                  {loadingCategories
                    ? "Loading categories..."
                    : "Select a category"}
                </option>

                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>

              {!loadingCategories && categories.length === 0 && (
                <p className="mt-2 text-sm text-red-600">
                  No active categories found. Please contact the administrator.
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Cover Image URL
              </label>

              <input
                type="url"
                name="image"
                value={form.image}
                onChange={updateField}
                placeholder="https://example.com/image.jpg"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-primary"
              />
            </div>
          </section>

          <hr className="border-gray-200" />

          <section className="space-y-5">
            <h2 className="text-lg font-bold text-gray-900">
              Pricing & Guest Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Price Per Person (BDT) *
                </label>

                <input
                  type="number"
                  name="pricePerPerson"
                  value={form.pricePerPerson}
                  onChange={updateField}
                  required
                  min="1"
                  step="0.01"
                  placeholder="e.g. 850"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Minimum Guests *
                </label>

                <input
                  type="number"
                  name="minGuests"
                  value={form.minGuests}
                  onChange={updateField}
                  required
                  min="1"
                  max="10000"
                  step="1"
                  className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            </div>
          </section>

          <hr className="border-gray-200" />

          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Menu Items *
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Add the dishes included in this package.
                </p>
              </div>

              <button
                type="button"
                onClick={addMenuItem}
                className="inline-flex items-center gap-2 rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold text-primary hover:bg-green-100"
              >
                <Plus size={17} />
                Add Menu Item
              </button>
            </div>

            {form.menuItems.map((item, index) => (
              <div
                key={index}
                className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-800">
                    <Utensils size={17} className="text-primary" />
                    Menu Item {index + 1}
                  </h3>

                  <button
                    type="button"
                    onClick={() => removeMenuItem(index)}
                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                    aria-label={`Remove menu item ${index + 1}`}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>

                <input
                  value={item.name}
                  onChange={(event) =>
                    updateMenuItem(index, "name", event.target.value)
                  }
                  required
                  minLength={2}
                  maxLength={80}
                  placeholder="Dish name (e.g. Chicken Roast)"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-primary"
                />

                <input
                  value={item.category}
                  onChange={(event) =>
                    updateMenuItem(index, "category", event.target.value)
                  }
                  maxLength={50}
                  placeholder="Category (e.g. Main Course)"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-primary"
                />

                <textarea
                  value={item.description}
                  onChange={(event) =>
                    updateMenuItem(index, "description", event.target.value)
                  }
                  maxLength={200}
                  rows={2}
                  placeholder="Short dish description"
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            ))}
          </section>

          <hr className="border-gray-200" />

          <section>
            <label className="mb-2 block text-sm font-semibold text-gray-700">
              Additional Information
            </label>

            <textarea
              name="additionalInfo"
              value={form.additionalInfo}
              onChange={updateField}
              maxLength={1000}
              rows={3}
              placeholder="Any additional package information..."
              className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-primary"
            />
          </section>

          <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-6 sm:flex-row">
            <Link
              href="/dashboard/manager/packages"
              className="rounded-xl border border-gray-300 px-6 py-3 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={submitting || loadingCategories || categories.length === 0}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-7 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}

              {submitting ? "Creating Package..." : "Create Package"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
