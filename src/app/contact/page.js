"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  CalendarDays,
  MessageCircle,
  Package,
  ShieldCheck,
  Send,
  CheckCircle2,
} from "lucide-react";
import toast from "react-hot-toast";
import { apiRequest } from "@/lib/api";

const topics = [
  {
    icon: Package,
    title: "Package Information",
    description: "Explore available catering packages and their menu details.",
    href: "/packages",
    link: "Browse packages",
  },
  {
    icon: CalendarDays,
    title: "Booking Assistance",
    description: "Sign in to submit a booking request and track its progress.",
    href: "/login",
    link: "Open your account",
  },
  {
    icon: ShieldCheck,
    title: "Account Support",
    description: "Access your dashboard to manage your account and activities.",
    href: "/login",
    link: "Sign in",
  },
];

const initialForm = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

export default function ContactPage() {
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (form.name.trim().length < 2) {
      toast.error("Please enter your name.");
      return;
    }

    if (form.subject.trim().length < 3) {
      toast.error("Subject must contain at least 3 characters.");
      return;
    }

    if (form.message.trim().length < 10) {
      toast.error("Message must contain at least 10 characters.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await apiRequest("/api/contact", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject.trim(),
          message: form.message.trim(),
        }),
      });

      toast.success(result.message || "Message submitted successfully.");
      setForm(initialForm);
      setSubmitted(true);
    } catch (error) {
      toast.error(error.message || "Could not submit your message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-white">
      <section className="bg-[#12372a] px-6 py-24 text-center text-white">
        <div className="container-width mx-auto max-w-3xl">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10">
            <MessageCircle size={30} />
          </div>
          <h1 className="mt-7 text-4xl font-bold md:text-5xl">
            Let&apos;s Make Your Event Special
          </h1>
          <p className="mx-auto mt-6 max-w-2xl leading-8 text-white/75">
            Have a question or need assistance? Send us a message. Our team
            will be happy to help you.
          </p>
        </div>
      </section>

      <section className="container-width mx-auto px-6 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#36845c]">
            How Can We Help?
          </p>
          <h2 className="mt-4 text-3xl font-bold text-[#18392d] md:text-4xl">
            Find the help you need
          </h2>
          <p className="mt-4 leading-7 text-gray-600">
            Choose a topic or send a message directly to our support team.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {topics.map((topic) => {
            const Icon = topic.icon;

            return (
              <article
                key={topic.title}
                className="rounded-2xl border border-[#e5ece6] p-8 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf4ec] text-[#1d513b]">
                  <Icon size={24} />
                </div>
                <h3 className="mt-6 text-xl font-bold text-[#18392d]">
                  {topic.title}
                </h3>
                <p className="mt-3 min-h-14 leading-7 text-gray-600">
                  {topic.description}
                </p>
                <Link
                  href={topic.href}
                  className="mt-6 inline-flex items-center gap-2 font-semibold text-[#1d513b] hover:text-[#36845c]"
                >
                  {topic.link} <ArrowRight size={17} />
                </Link>
              </article>
            );
          })}
        </div>

        <div className="mx-auto mt-16 max-w-3xl rounded-3xl border border-[#e5ece6] bg-white p-6 shadow-sm sm:p-10">
          <div className="mb-8">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#36845c]">
              Contact Support
            </p>
            <h2 className="mt-3 text-2xl font-bold text-[#18392d] sm:text-3xl">
              Send us a message
            </h2>
            <p className="mt-3 leading-7 text-gray-600">
              Fill out the form below. All fields are required.
            </p>
          </div>

          {submitted && (
            <div role="status" aria-live="polite" className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
              <CheckCircle2 size={21} className="mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Message received!</p>
                <p className="mt-1 text-sm">
                  Your message has been sent to the CaterPro support team.
                </p>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} aria-busy={submitting} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="contact-name" className="mb-2 block text-sm font-semibold text-[#18392d]">
                  Full Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  minLength={2}
                  maxLength={100}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#36845c] focus:ring-2 focus:ring-[#36845c]/15"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="mb-2 block text-sm font-semibold text-[#18392d]">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  name="email"
                  autoComplete="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  maxLength={254}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#36845c] focus:ring-2 focus:ring-[#36845c]/15"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="mb-2 block text-sm font-semibold text-[#18392d]">
                Subject
              </label>
              <input
                id="contact-subject"
                name="subject"
                value={form.subject}
                onChange={handleChange}
                required
                minLength={3}
                maxLength={150}
                placeholder="What do you need help with?"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#36845c] focus:ring-2 focus:ring-[#36845c]/15"
              />
            </div>

            <div>
              <label htmlFor="contact-message" className="mb-2 block text-sm font-semibold text-[#18392d]">
                Your Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                value={form.message}
                onChange={handleChange}
                required
                minLength={10}
                maxLength={3000}
                rows={6}
                placeholder="Write your message here..."
                className="w-full resize-y rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#36845c] focus:ring-2 focus:ring-[#36845c]/15"
              />
              <p aria-live="polite" className="mt-2 text-right text-xs text-gray-400">
                {form.message.length}/3000 characters
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d513b] px-6 py-3.5 font-semibold text-white transition hover:bg-[#12372a] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              <Send size={17} />
              {submitting ? "Sending Message..." : "Send Message"}
            </button>
          </form>
        </div>

        <div className="mt-16 rounded-3xl bg-[#f0f6f1] px-8 py-12 text-center">
          <h2 className="text-2xl font-bold text-[#18392d]">
            Ready to plan your next event?
          </h2>
          <p className="mx-auto mt-3 max-w-xl leading-7 text-gray-600">
            Discover our available catering packages and find an option that
            suits your event.
          </p>
          <Link
            href="/packages"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-[#1d513b] px-6 py-3 font-semibold text-white transition hover:bg-[#12372a]"
          >
            Explore Packages <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </main>
  );
}