"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  Building2,
  Image as ImageIcon,
  Save,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const initialForm = {
  name: "",
  email: "",
  image: "",
  phone: "",
  address: "",
  businessName: "",
  businessAddress: "",
};

const InputField = ({
  label,
  name,
  value,
  onChange,
  placeholder,
  icon: Icon,
  type = "text",
  readOnly = false,
  required = false,
  autoComplete = "off",
}) => (
  <div>
    <label
      htmlFor={name}
      className="mb-2 block text-sm font-semibold text-[#26352d]"
    >
      {label}
    </label>

    <div className="relative">
      <Icon
        size={18}
        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
      />

      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        readOnly={readOnly}
        required={required}
        autoComplete={autoComplete}
        maxLength={
          name === "address" || name === "businessAddress"
            ? 300
            : name === "phone"
              ? 30
              : 1000
        }
        className={`w-full rounded-xl border border-[#e2e9e3] bg-white py-3 pl-11 pr-4 text-sm text-[#17251f] outline-none transition placeholder:text-gray-400 focus:border-[#176b45] focus:ring-2 focus:ring-[#176b45]/10 ${
          readOnly ? "cursor-not-allowed bg-gray-50 text-gray-500" : ""
        }`}
      />
    </div>
  </div>
);

export default function ProfileForm({ role }) {
  const { data: session, isPending } = useSession();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState("");

  const isManager = role === "manager";
  const dashboardPath = isManager
    ? "/dashboard/manager"
    : "/dashboard/customer";

  useEffect(() => {
    if (isPending || !session?.user) return;

    let active = true;

    const loadProfile = async () => {
      try {
        setLoading(true);
        setLoadError("");

        const result = await apiRequest("/api/profile/me");

        if (active) {
          setForm({
            ...initialForm,
            ...result.data,
            image: result.data?.image || "",
            email: result.data?.email || session.user.email || "",
          });
        }
      } catch (error) {
        if (active) {
          setLoadError(error.message || "Unable to load your profile.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const timer = window.setTimeout(loadProfile, 0);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [isPending, session, role]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    if (form.name.trim().length < 2) {
      toast.error("Name must contain at least 2 characters.");
      return;
    }

    if (isManager && form.businessName.trim().length < 2) {
      toast.error("Please enter your business name.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        image: form.image.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      };

      if (isManager) {
        payload.businessName = form.businessName.trim();
        payload.businessAddress = form.businessAddress.trim();
      }

      const result = await apiRequest("/api/profile/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      setForm((previous) => ({
        ...previous,
        ...result.data,
        image: result.data?.image || "",
      }));

      toast.success(result.message || "Profile updated successfully.");
    } catch (error) {
      toast.error(error.message || "Unable to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-medium text-[#176b45]">
          <LoaderCircle size={22} className="animate-spin" />
          Loading your profile...
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <div className="rounded-2xl border border-red-100 bg-red-50 p-7 text-center">
          <AlertCircle size={35} className="mx-auto mb-3 text-red-500" />
          <h2 className="text-lg font-bold text-gray-900">
            Could not load profile
          </h2>
          <p className="mt-2 text-sm text-gray-600">{loadError}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-[#176b45] px-5 py-3 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7faf7] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <Link
          href={dashboardPath}
          className="mb-7 inline-flex items-center gap-2 text-sm font-semibold text-[#176b45] transition hover:gap-3"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#176b45]">
            Account Settings
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#17251f] sm:text-4xl">
            My Profile
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-gray-500">
            Manage your personal information and keep your CaterPro account up to date.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="overflow-hidden rounded-3xl border border-[#e7eee8] bg-white shadow-sm"
        >
          <div className="border-b border-[#edf1ed] px-6 py-6 sm:px-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-[#e9f3ed] text-[#176b45]">
                {form.image ? (
                  <div
                    role="img"
                    aria-label="Profile"
                    className="h-full w-full bg-cover bg-center"
                    style={{
                      backgroundImage: `url("${form.image}")`,
                    }}
                  />
                ) : (
                  <UserRound size={27} />
                )}
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#17251f]">
                  Personal Information
                </h2>
                <p className="mt-1 text-xs text-gray-500">
                  Your account information and contact details
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8 p-6 sm:p-8">
            <div className="grid gap-5 sm:grid-cols-2">
              <InputField
                label="Full Name"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                icon={UserRound}
                required
                autoComplete="name"
              />

              <InputField
                label="Email Address"
                name="email"
                value={form.email}
                onChange={() => {}}
                placeholder="Your email"
                icon={Mail}
                readOnly
                autoComplete="email"
              />

              <InputField
                label="Phone Number"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                icon={Phone}
                type="tel"
                autoComplete="tel"
              />

              <InputField
                label="Profile Image URL"
                name="image"
                value={form.image}
                onChange={handleChange}
                placeholder="https://example.com/photo.jpg"
                icon={ImageIcon}
                type="url"
              />
            </div>

            <InputField
              label="Personal Address"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="Enter your address"
              icon={MapPin}
              autoComplete="street-address"
            />

            {isManager && (
              <div className="border-t border-[#edf1ed] pt-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e9f3ed] text-[#176b45]">
                    <Building2 size={21} />
                  </div>
                  <div>
                    <h2 className="font-bold text-[#17251f]">
                      Business Information
                    </h2>
                    <p className="mt-1 text-xs text-gray-500">
                      Information displayed with your catering packages
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <InputField
                    label="Business Name"
                    name="businessName"
                    value={form.businessName}
                    onChange={handleChange}
                    placeholder="Enter your catering business name"
                    icon={Building2}
                    required
                    autoComplete="organization"
                  />

                  <InputField
                    label="Business Address"
                    name="businessAddress"
                    value={form.businessAddress}
                    onChange={handleChange}
                    placeholder="Enter your business address"
                    icon={MapPin}
                    autoComplete="street-address"
                  />
                </div>
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-[#edf1ed] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-center gap-2 text-xs text-gray-500">
                <CheckCircle2 size={15} className="text-[#176b45]" />
                Your email and account role cannot be changed here.
              </p>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#176b45] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#105638] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Save size={18} />
                )}
                {saving ? "Saving Changes..." : "Save Changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}