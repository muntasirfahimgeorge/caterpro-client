"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  ArrowLeft, ChevronLeft, ChevronRight, Search,
  ShieldCheck, Users, RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const roleStyles = {
  admin: "bg-purple-100 text-purple-700",
  manager: "bg-blue-100 text-blue-700",
  customer: "bg-emerald-100 text-emerald-700",
};

const formatDate = (date) => {
  if (!date) return "N/A";
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime())
    ? "N/A"
    : parsed.toLocaleDateString("en-BD", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

export default function AdminUsersPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const currentUserId = session?.user?.id;

  const fetchUsers = useCallback(async (
    page = 1,
    searchValue = search,
    roleValue = role
  ) => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (searchValue.trim()) {
        params.set("search", searchValue.trim());
      }

      if (roleValue !== "all") {
        params.set("role", roleValue);
      }

      const result = await apiRequest(
        `/api/admin/users?${params.toString()}`
      );

      setUsers(result.data || []);
      setPagination(result.pagination || {
        total: 0,
        page: 1,
        limit: 10,
        totalPages: 1,
      });
    } catch (err) {
      setError(err.message || "Unable to load users.");
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, role]);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace("/login");
      return;
    }

    if (session.user.role !== "admin") {
      router.replace("/");
      return;
    }

    const timer = window.setTimeout(() => {
      fetchUsers(1, search, role);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [isPending, session, router, fetchUsers, search, role]);

  const handleRoleChange = async (user, newRole) => {
    if (user.id === currentUserId || user.role === newRole) return;

    const confirmed = window.confirm(
      `Change ${user.name || user.email}'s role to ${newRole}?`
    );

    if (!confirmed) return;

    setUpdatingId(user.id);

    try {
      const result = await apiRequest(
        `/api/admin/users/${encodeURIComponent(user.id)}/role`,
        {
          method: "PATCH",
          body: JSON.stringify({ role: newRole }),
        }
      );

      toast.success(result.message || "User role updated.");
      await fetchUsers(pagination.page, search, role);
    } catch (err) {
      toast.error(err.message || "Unable to update user role.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (isPending || !session?.user || session.user.role !== "admin") {
    return (
      <main className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#176b45] border-t-transparent" />
          <p className="mt-4 text-sm text-gray-500">Loading admin panel...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f9f6] px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/admin"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-[#176b45]"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#176b45]">
              <ShieldCheck size={18} />
              ADMIN MANAGEMENT
            </div>
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage customer accounts, catering managers and administrator roles.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchUsers(1, search, role)}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh Users
          </button>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Total Users</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {pagination.total}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Current Page</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {pagination.page} / {pagination.totalPages || 1}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <p className="text-sm text-gray-500">Users Displayed</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">
              {users.length}
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5 sm:p-6">
            <h2 className="text-lg font-bold text-gray-900">
              All Registered Users
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Search accounts and manage their access roles.
            </p>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search by name or email..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none focus:border-[#176b45] focus:bg-white"
                />
              </div>

              <select
                value={role}
                onChange={(event) => setRole(event.target.value)}
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#176b45]"
              >
                <option value="all">All Roles</option>
                <option value="customer">Customers</option>
                <option value="manager">Managers</option>
                <option value="admin">Administrators</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="m-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => fetchUsers(1, search, role)}
                className="mt-2 font-semibold underline"
              >
                Try again
              </button>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-[#fafbf9] text-xs uppercase tracking-wider text-gray-500">
                <tr>
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-6 py-4 font-semibold">Joined</th>
                  <th className="px-6 py-4 font-semibold">Role</th>
                  <th className="px-6 py-4 font-semibold">Manage Role</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-[#176b45] border-t-transparent" />
                      <p className="mt-3 text-sm text-gray-500">Loading users...</p>
                    </td>
                  </tr>
                ) : users.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-16 text-center">
                      <Users size={34} className="mx-auto text-gray-300" />
                      <p className="mt-3 font-semibold text-gray-700">No users found</p>
                      <p className="mt-1 text-sm text-gray-500">
                        Try changing your search or role filter.
                      </p>
                    </td>
                  </tr>
                ) : (
                  users.map((user) => {
                    const isCurrentUser = user.id === currentUserId;

                    return (
                      <tr key={user.id} className="transition hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {user.image ? (
                              <Image
                                src={user.image}
                                alt=""
                                width={40}
                                height={40}
                                unoptimized
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8f2eb] font-bold text-[#176b45]">
                                {(user.name || user.email || "U").charAt(0).toUpperCase()}
                              </div>
                            )}
                            <div>
                              <p className="font-semibold text-gray-900">
                                {user.name || "Unnamed User"}
                              </p>
                              {isCurrentUser && (
                                <span className="text-xs text-[#176b45]">You</span>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4 text-sm text-gray-600">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${roleStyles[user.role] || "bg-gray-100 text-gray-600"}`}>
                            {user.role || "customer"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            value={user.role || "customer"}
                            disabled={isCurrentUser || updatingId === user.id}
                            onChange={(event) => handleRoleChange(user, event.target.value)}
                            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm capitalize outline-none focus:border-[#176b45] disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-60"
                          >
                            <option value="customer">Customer</option>
                            <option value="manager">Manager</option>
                            <option value="admin">Admin</option>
                          </select>
                          {updatingId === user.id && (
                            <span className="ml-2 text-xs text-gray-500">Updating...</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col items-center justify-between gap-4 border-t border-gray-100 px-5 py-4 sm:flex-row">
            <p className="text-sm text-gray-500">
              Showing {users.length ? (pagination.page - 1) * pagination.limit + 1 : 0}
              {" "}to{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)}
              {" "}of {pagination.total} users
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={loading || pagination.page <= 1}
                onClick={() => fetchUsers(pagination.page - 1, search, role)}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="px-2 text-sm font-semibold text-gray-700">
                {pagination.page} / {pagination.totalPages || 1}
              </span>

              <button
                type="button"
                disabled={loading || pagination.page >= (pagination.totalPages || 1)}
                onClick={() => fetchUsers(pagination.page + 1, search, role)}
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}