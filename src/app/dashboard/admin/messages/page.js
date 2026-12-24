"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MessageSquare,
  Search,
  RefreshCw,
  CheckCircle2,
  Clock,
  Mail,
  User,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  Inbox,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

const statusStyles = {
  new: "bg-blue-50 text-blue-700 border-blue-200",
  read: "bg-amber-50 text-amber-700 border-amber-200",
  resolved: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const formatDate = (value) => {
  if (!value) return "N/A";

  return new Date(value).toLocaleString("en-BD", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [selectedMessage, setSelectedMessage] = useState(null);

  const loadMessages = useCallback(async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const query = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (status) query.set("status", status);

      const result = await apiRequest(
        `/api/contact/admin?${query.toString()}`
      );

      setMessages(result.data || []);
      setPagination(
        result.pagination || {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 1,
        }
      );
    } catch (error) {
      toast.error(error.message || "Failed to load contact messages.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, status]);

  useEffect(() => {
    Promise.resolve().then(() => loadMessages());
  }, [loadMessages]);

  const updateStatus = async (message, nextStatus) => {
    const id = message._id || message.id;
    if (!id) {
      toast.error("Message ID is missing.");
      return;
    }

    setUpdatingId(id);

    try {
      await apiRequest(`/api/contact/admin/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      toast.success(
        nextStatus === "read"
          ? "Message marked as read."
          : "Message marked as resolved."
      );

      setSelectedMessage((current) =>
        current && (current._id || current.id) === id
          ? { ...current, status: nextStatus }
          : current
      );

      await loadMessages(true);
    } catch (error) {
      toast.error(error.message || "Could not update message status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const newCount = messages.filter((item) => item.status === "new").length;
  const readCount = messages.filter((item) => item.status === "read").length;
  const resolvedCount = messages.filter(
    (item) => item.status === "resolved"
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-emerald-700">
              <MessageSquare size={17} />
              Customer Support
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Contact Messages
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Review and manage inquiries submitted through the contact page.
            </p>
          </div>

          <button
            onClick={() => loadMessages(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                New Messages
              </p>
              <span className="rounded-xl bg-blue-50 p-2 text-blue-600">
                <Inbox size={19} />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {newCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              On this page
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Read Messages
              </p>
              <span className="rounded-xl bg-amber-50 p-2 text-amber-600">
                <Mail size={19} />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {readCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              On this page
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Resolved Messages
              </p>
              <span className="rounded-xl bg-emerald-50 p-2 text-emerald-600">
                <CheckCircle2 size={19} />
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">
              {resolvedCount}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              On this page
            </p>
          </div>
        </div>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                Customer Inquiries
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {pagination.total || 0} total messages
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Search size={17} className="text-slate-400" />
              <select
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-500 sm:w-44"
              >
                <option value="">All Messages</option>
                <option value="new">New</option>
                <option value="read">Read</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <div className="flex items-center gap-3 text-sm text-slate-500">
                <RefreshCw size={18} className="animate-spin" />
                Loading messages...
              </div>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="rounded-2xl bg-slate-100 p-4 text-slate-400">
                <Inbox size={30} />
              </div>
              <h3 className="mt-4 font-semibold text-slate-800">
                No messages found
              </h3>
              <p className="mt-1 max-w-sm text-sm text-slate-500">
                Customer contact submissions will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {messages.map((message) => {
                const id = message._id || message.id;

                return (
                  <div
                    key={id}
                    className="flex flex-col gap-4 p-5 transition hover:bg-slate-50/70 lg:flex-row lg:items-center lg:justify-between"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedMessage(message)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">
                          {message.subject}
                        </h3>
                        <span
                          className={`rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
                            statusStyles[message.status] ||
                            "border-slate-200 bg-slate-50 text-slate-600"
                          }`}
                        >
                          {message.status || "new"}
                        </span>
                      </div>

                      <p className="line-clamp-2 text-sm leading-6 text-slate-600">
                        {message.message}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <User size={13} />
                          {message.name}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Mail size={13} />
                          {message.email}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={13} />
                          {formatDate(message.createdAt)}
                        </span>
                      </div>
                    </button>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedMessage(message)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white"
                      >
                        View Details
                      </button>

                      {message.status === "new" && (
                        <button
                          type="button"
                          disabled={updatingId === id}
                          onClick={() => updateStatus(message, "read")}
                          className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-100 disabled:opacity-50"
                        >
                          Mark Read
                        </button>
                      )}

                      {message.status !== "resolved" && (
                        <button
                          type="button"
                          disabled={updatingId === id}
                          onClick={() => updateStatus(message, "resolved")}
                          className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Resolve
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Showing {messages.length} of {pagination.total || 0} messages
            </p>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="text-sm font-medium text-slate-600">
                Page {pagination.page || page} of{" "}
                {Math.max(1, pagination.totalPages || 1)}
              </span>

              <button
                type="button"
                disabled={
                  page >= (pagination.totalPages || 1) || loading
                }
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages || 1, current + 1)
                  )
                }
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {selectedMessage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => setSelectedMessage(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-dialog-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2
                  id="message-dialog-title"
                  className="text-lg font-bold text-slate-900"
                >
                  Message Details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Submitted {formatDate(selectedMessage.createdAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close message details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Subject
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  {selectedMessage.subject}
                </h3>
              </div>

              <div className="grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-400">Sender</p>
                  <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-800">
                    <User size={15} />
                    {selectedMessage.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Email Address</p>
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="mt-1 flex items-center gap-2 break-all text-sm font-medium text-emerald-700 hover:underline"
                  >
                    <Mail size={15} />
                    {selectedMessage.email}
                  </a>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Submitted</p>
                  <p className="mt-1 flex items-center gap-2 text-sm text-slate-700">
                    <CalendarDays size={15} />
                    {formatDate(selectedMessage.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400">Current Status</p>
                  <span
                    className={`mt-1 inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${
                      statusStyles[selectedMessage.status] ||
                      "border-slate-200 bg-slate-50 text-slate-600"
                    }`}
                  >
                    {selectedMessage.status || "new"}
                  </span>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Message
                </p>
                <div className="whitespace-pre-wrap rounded-xl border border-slate-200 p-4 text-sm leading-7 text-slate-700">
                  {selectedMessage.message}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-2">
                {selectedMessage.status === "new" && (
                  <button
                    type="button"
                    disabled={
                      updatingId ===
                      (selectedMessage._id || selectedMessage.id)
                    }
                    onClick={() => updateStatus(selectedMessage, "read")}
                    className="rounded-xl bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Clock size={16} />
                      Mark as Read
                    </span>
                  </button>
                )}

                {selectedMessage.status !== "resolved" && (
                  <button
                    type="button"
                    disabled={
                      updatingId ===
                      (selectedMessage._id || selectedMessage.id)
                    }
                    onClick={() =>
                      updateStatus(selectedMessage, "resolved")
                    }
                    className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    <span className="inline-flex items-center gap-2">
                      <CheckCircle2 size={16} />
                      Mark as Resolved
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}