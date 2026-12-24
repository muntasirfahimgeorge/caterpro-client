"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Clock,
  Trash2,
  RefreshCw,
  Inbox,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      setLoading(true);
      const result = await apiRequest("/api/notifications/my");
      setNotifications(result.data || []);
      setUnreadCount(result.unreadCount || 0);
    } catch (error) {
      toast.error(error.message || "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    apiRequest("/api/notifications/my")
      .then((result) => {
        if (!active) return;
        setNotifications(result.data || []);
        setUnreadCount(result.unreadCount || 0);
      })
      .catch((error) => {
        if (active) {
          toast.error(error.message || "Could not load notifications.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const markAsRead = async (id) => {
    try {
      await apiRequest(`/api/notifications/${id}/read`, {
        method: "PATCH",
      });

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === id ? { ...item, isRead: true } : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      toast.error(error.message || "Could not update notification.");
    }
  };

  const markAllAsRead = async () => {
    try {
      setProcessing(true);
      await apiRequest("/api/notifications/read-all", {
        method: "PATCH",
      });

      setNotifications((previous) =>
        previous.map((item) => ({ ...item, isRead: true }))
      );
      setUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (error) {
      toast.error(error.message || "Could not update notifications.");
    } finally {
      setProcessing(false);
    }
  };

  const deleteNotification = async (id) => {
    try {
      await apiRequest(`/api/notifications/${id}`, {
        method: "DELETE",
      });

      const deleted = notifications.find((item) => item._id === id);

      setNotifications((previous) =>
        previous.filter((item) => item._id !== id)
      );

      if (deleted && !deleted.isRead) {
        setUnreadCount((previous) => Math.max(0, previous - 1));
      }

      toast.success("Notification deleted.");
    } catch (error) {
      toast.error(error.message || "Could not delete notification.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-[#176b45]">
            Your updates
          </p>
          <h1 className="mt-1 text-2xl font-extrabold text-[#17251f] sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Stay updated about your bookings and event progress.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadNotifications}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            onClick={markAllAsRead}
            disabled={processing || unreadCount === 0}
            className="flex items-center gap-2 rounded-xl bg-[#176b45] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#105536] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CheckCheck size={16} />
            Mark all read
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Total</p>
            <Bell className="text-[#176b45]" size={20} />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#17251f]">
            {notifications.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Unread</p>
            <Clock className="text-amber-500" size={20} />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#17251f]">
            {unreadCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-500">Read</p>
            <CheckCheck className="text-emerald-600" size={20} />
          </div>
          <p className="mt-3 text-3xl font-extrabold text-[#17251f]">
            {notifications.length - unreadCount}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="font-bold text-[#17251f]">Recent activity</h2>
          <span className="text-xs font-medium text-gray-400">
            {notifications.length} notifications
          </span>
        </div>

        {loading ? (
          <div className="space-y-4 p-5">
            {[1, 2, 3].map((item) => (
              <div key={item} className="flex animate-pulse gap-4">
                <div className="h-11 w-11 rounded-xl bg-gray-100" />
                <div className="flex-1 space-y-2 py-1">
                  <div className="h-4 w-1/3 rounded bg-gray-100" />
                  <div className="h-3 w-2/3 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e9f3ed] text-[#176b45]">
              <Inbox size={30} />
            </div>
            <h3 className="mt-5 font-bold text-[#17251f]">
              No notifications yet
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Your booking updates will appear here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {notifications.map((item) => (
              <div
                key={item._id}
                className={`flex gap-3 px-5 py-5 transition hover:bg-gray-50 sm:gap-4 ${
                  !item.isRead ? "bg-[#f5faf6]" : "bg-white"
                }`}
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e9f3ed] text-[#176b45]">
                  <Bell size={19} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-[#17251f]">
                      {item.title}
                    </h3>
                    {!item.isRead && (
                      <span className="rounded-full bg-[#176b45] px-2 py-0.5 text-[10px] font-bold text-white">
                        NEW
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm leading-6 text-gray-600">
                    {item.message}
                  </p>

                  <p className="mt-2 text-xs text-gray-400">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleString()
                      : "Recently"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-3">
                    {item.link && (
                      <Link
                        href={item.link}
                        onClick={() => {
                          if (!item.isRead) markAsRead(item._id);
                        }}
                        className="text-xs font-bold text-[#176b45] hover:underline"
                      >
                        View details
                      </Link>
                    )}

                    {!item.isRead && (
                      <button
                        type="button"
                        onClick={() => markAsRead(item._id)}
                        className="text-xs font-semibold text-gray-500 hover:text-[#176b45]"
                      >
                        Mark as read
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => deleteNotification(item._id)}
                      className="flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}