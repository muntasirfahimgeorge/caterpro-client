"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FolderOpen,
  Plus,
  Search,
  Pencil,
  X,
  CheckCircle2,
  XCircle,
  LoaderCircle,
  Layers3,
  Package,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

export default function AdminCategoriesPage() {
  const { data: session, isPending: sessionLoading } = useSession();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
  });

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const result = await apiRequest("/api/categories/admin");
      setCategories(result.data || []);
    } catch (error) {
      toast.error(error.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!session?.user) return;

    const timer = window.setTimeout(() => {
      fetchCategories();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [session, fetchCategories]);

  const filteredCategories = useMemo(() => {
    return categories.filter((category) => {
      const matchesSearch =
        category.name?.toLowerCase().includes(search.toLowerCase()) ||
        category.description?.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && category.isActive) ||
        (statusFilter === "inactive" && !category.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [categories, search, statusFilter]);

  const activeCount = categories.filter((item) => item.isActive).length;
  const inactiveCount = categories.length - activeCount;

  const openCreateModal = () => {
    setEditingCategory(null);
    setForm({ name: "", description: "" });
    setModalOpen(true);
  };

  const openEditModal = (category) => {
    setEditingCategory(category);
    setForm({
      name: category.name || "",
      description: category.description || "",
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setModalOpen(false);
    setEditingCategory(null);
    setForm({ name: "", description: "" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const name = form.name.trim();
    const description = form.description.trim();

    if (name.length < 2) {
      toast.error("Category name must contain at least 2 characters.");
      return;
    }

    if (name.length > 50) {
      toast.error("Category name cannot exceed 50 characters.");
      return;
    }

    if (description.length > 200) {
      toast.error("Description cannot exceed 200 characters.");
      return;
    }

    try {
      setSaving(true);

      if (editingCategory) {
        await apiRequest(`/api/categories/${editingCategory._id}`, {
          method: "PATCH",
          body: JSON.stringify({ name, description }),
        });
        toast.success("Category updated successfully.");
      } else {
        await apiRequest("/api/categories", {
          method: "POST",
          body: JSON.stringify({ name, description }),
        });
        toast.success("Category created successfully.");
      }

      setModalOpen(false);
      setEditingCategory(null);
      setForm({ name: "", description: "" });
      await fetchCategories();
    } catch (error) {
      toast.error(error.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (category) => {
    const nextStatus = !category.isActive;
    const confirmed = window.confirm(
      `Are you sure you want to ${nextStatus ? "activate" : "deactivate"} "${category.name}"?`
    );

    if (!confirmed) return;

    try {
      await apiRequest(`/api/categories/${category._id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: nextStatus }),
      });

      toast.success(
        nextStatus
          ? "Category activated successfully."
          : "Category deactivated successfully."
      );

      await fetchCategories();
    } catch (error) {
      toast.error(error.message || "Unable to update category status.");
    }
  };

  if (sessionLoading || (session?.user && loading)) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#f7f8f6]">
        <div className="flex items-center gap-3 text-sm font-medium text-[#647067]">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading categories...
        </div>
      </main>
    );
  }

  if (!session?.user || session.user.role !== "admin") {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center bg-[#f7f8f6] px-5 text-center">
        <FolderOpen className="mb-4 h-12 w-12 text-[#9aa49b]" />
        <h1 className="text-2xl font-bold text-[#20352a]">
          Access Restricted
        </h1>
        <p className="mt-2 text-sm text-[#69766d]">
          Only administrators can manage categories.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-[#244b35] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Home
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f8f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#68766c] transition hover:text-[#244b35]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Admin Dashboard
        </Link>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#52755b]">
              <Layers3 className="h-4 w-4" />
              CONTENT MANAGEMENT
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#20352a] sm:text-4xl">
              Category Management
            </h1>
            <p className="mt-2 text-sm text-[#738077]">
              Create, update and manage your catering package categories.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#244b35] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#183b28]"
          >
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <StatCard
            title="Total Categories"
            value={categories.length}
            icon={<FolderOpen className="h-5 w-5" />}
          />
          <StatCard
            title="Active Categories"
            value={activeCount}
            icon={<CheckCircle2 className="h-5 w-5" />}
          />
          <StatCard
            title="Inactive Categories"
            value={inactiveCount}
            icon={<XCircle className="h-5 w-5" />}
          />
        </div>

        <section className="mt-8 overflow-hidden rounded-2xl border border-[#e8ece7] bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-[#edf0ec] p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-[#20352a]">
                All Categories
              </h2>
              <p className="mt-1 text-sm text-[#839087]">
                {filteredCategories.length} categories found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa49b]" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search categories..."
                  className="h-11 w-full rounded-xl border border-[#e2e8e1] bg-[#fbfcfa] pl-10 pr-4 text-sm outline-none transition focus:border-[#52755b] sm:w-64"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="h-11 rounded-xl border border-[#e2e8e1] bg-[#fbfcfa] px-4 text-sm text-[#34463a] outline-none focus:border-[#52755b]"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {filteredCategories.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f0f4ef] text-[#64806a]">
                <FolderOpen className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#263b2e]">
                No categories found
              </h3>
              <p className="mt-1 max-w-sm text-sm text-[#839087]">
                {search || statusFilter !== "all"
                  ? "Try changing your search or status filter."
                  : "Create your first category to organize catering packages."}
              </p>
              {!search && statusFilter === "all" && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-5 rounded-xl bg-[#244b35] px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Create Category
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-[#f8faf7] text-xs uppercase tracking-wider text-[#849087]">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Category</th>
                      <th className="px-6 py-4 font-semibold">Slug</th>
                      <th className="px-6 py-4 font-semibold">Description</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                      <th className="px-6 py-4 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#edf0ec]">
                    {filteredCategories.map((category) => (
                      <tr key={category._id} className="transition hover:bg-[#fbfcfa]">
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ed] text-[#52755b]">
                              <Package className="h-5 w-5" />
                            </div>
                            <span className="font-semibold text-[#293c30]">
                              {category.name}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-5 text-sm text-[#748077]">
                          {category.slug || "-"}
                        </td>
                        <td className="max-w-xs px-6 py-5 text-sm text-[#748077]">
                          <p className="line-clamp-2">
                            {category.description || "No description"}
                          </p>
                        </td>
                        <td className="px-6 py-5">
                          <StatusBadge active={category.isActive} />
                        </td>
                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(category)}
                              title="Edit category"
                              className="rounded-lg border border-[#e5eae4] p-2 text-[#64766a] transition hover:bg-[#f0f5ef] hover:text-[#244b35]"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleStatus(category)}
                              className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                category.isActive
                                  ? "border border-red-100 text-red-600 hover:bg-red-50"
                                  : "border border-green-100 text-green-700 hover:bg-green-50"
                              }`}
                            >
                              {category.isActive ? "Deactivate" : "Activate"}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="divide-y divide-[#edf0ec] md:hidden">
                {filteredCategories.map((category) => (
                  <div key={category._id} className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#edf3ed] text-[#52755b]">
                          <Package className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-[#293c30]">
                            {category.name}
                          </h3>
                          <p className="mt-1 truncate text-xs text-[#89948b]">
                            {category.slug}
                          </p>
                        </div>
                      </div>
                      <StatusBadge active={category.isActive} />
                    </div>

                    <p className="mt-3 text-sm text-[#748077]">
                      {category.description || "No description"}
                    </p>

                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(category)}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#e5eae4] px-3 py-2 text-xs font-semibold text-[#49604f]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleStatus(category)}
                        className="rounded-lg border border-[#e5eae4] px-3 py-2 text-xs font-semibold text-[#49604f]"
                      >
                        {category.isActive ? "Deactivate" : "Activate"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#13251b]/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#20352a]">
                  {editingCategory ? "Edit Category" : "Create Category"}
                </h2>
                <p className="mt-1 text-sm text-[#839087]">
                  {editingCategory
                    ? "Update the category information."
                    : "Add a new category for catering packages."}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-[#849087] transition hover:bg-[#f1f4f0]"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label htmlFor="category-name" className="mb-2 block text-sm font-semibold text-[#34483a]">
                  Category Name
                </label>
                <input
                  id="category-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={50}
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                  placeholder="e.g. Wedding"
                  className="h-12 w-full rounded-xl border border-[#e1e8df] px-4 text-sm outline-none transition focus:border-[#52755b] focus:ring-2 focus:ring-[#52755b]/10"
                />
              </div>

              <div>
                <label htmlFor="category-description" className="mb-2 block text-sm font-semibold text-[#34483a]">
                  Description
                </label>
                <textarea
                  id="category-description"
                  rows={4}
                  maxLength={200}
                  value={form.description}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      description: event.target.value,
                    }))
                  }
                  placeholder="Write a short category description..."
                  className="w-full resize-none rounded-xl border border-[#e1e8df] px-4 py-3 text-sm outline-none transition focus:border-[#52755b] focus:ring-2 focus:ring-[#52755b]/10"
                />
                <p className="mt-1 text-right text-xs text-[#9aa49b]">
                  {form.description.length}/200
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-[#e1e8df] px-5 py-3 text-sm font-semibold text-[#526257] transition hover:bg-[#f8faf7]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#244b35] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#183b28] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && <LoaderCircle className="h-4 w-4 animate-spin" />}
                  {editingCategory ? "Save Changes" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="rounded-2xl border border-[#e8ece7] bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-[#7c8980]">{title}</p>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf3ed] text-[#52755b]">
          {icon}
        </div>
      </div>
      <p className="mt-4 text-3xl font-bold tabular-nums text-[#20352a]">
        {value}
      </p>
    </div>
  );
}

function StatusBadge({ active }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-gray-100 text-gray-600"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-green-500" : "bg-gray-400"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}