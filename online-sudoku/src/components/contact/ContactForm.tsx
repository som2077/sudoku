"use client";

import React, { useState } from "react";
import { Send, Check, Copy } from "lucide-react";

export function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("support");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Build mailto link so user can send immediately via their default client
    const subjectPrefix =
      topic === "bug"
        ? "[Bug Report]"
        : topic === "feedback"
          ? "[Feedback & Feature Request]"
          : topic === "privacy"
            ? "[Privacy & Data Request]"
            : "[Support Request]";

    const mailtoUrl = `mailto:somgautam2077@gmail.com?subject=${encodeURIComponent(
      `Sudoku King ${subjectPrefix} - ${name || "User"}`
    )}&body=${encodeURIComponent(
      `Hi Som,\n\nI am contacting you regarding Sudoku King:\n\nName: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}\n\n---\nSent via Sudoku King Contact Portal`
    )}`;

    window.location.href = mailtoUrl;
    setSubmitted(true);
  };

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs">
      <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
        Send us a message
      </h2>
      <p className="mt-1.5 text-xs sm:text-sm text-slate-500 leading-relaxed">
        Fill out the form below and we&apos;ll get back to you as soon as possible.
      </p>

      {submitted ? (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6 text-center">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-3">
            <Check className="h-5 w-5" />
          </div>
          <h3 className="text-base font-semibold text-emerald-950">
            Email Draft Ready
          </h3>
          <p className="mt-1 text-xs text-emerald-800 leading-relaxed max-w-sm mx-auto">
            Your default email application has opened with your message. If it didn&apos;t open, email us directly at{" "}
            <a href="mailto:somgautam2077@gmail.com" className="underline font-semibold">
              somgautam2077@gmail.com
            </a>
            .
          </p>
          <button
            type="button"
            onClick={() => setSubmitted(false)}
            className="mt-4 text-xs font-semibold text-emerald-800 underline hover:text-emerald-950 cursor-pointer"
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Your Name
              </label>
              <input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-all bg-slate-50/50 hover:bg-white"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="alex@example.com"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-all bg-slate-50/50 hover:bg-white"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="topic"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              What can we help you with?
            </label>
            <select
              id="topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-all bg-slate-50/50 hover:bg-white cursor-pointer"
            >
              <option value="support">General Support & Question</option>
              <option value="bug">Report a Bug / Puzzle Glitch</option>
              <option value="feedback">Feature Idea & Feedback</option>
              <option value="privacy">Privacy & Data Request</option>
              <option value="business">Partnership / Inquiries</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="message"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Message
            </label>
            <textarea
              id="message"
              required
              rows={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe what happened or how we can help..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900 transition-all bg-slate-50/50 hover:bg-white resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 active:scale-98 text-white px-6 py-3 text-xs sm:text-sm font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>Send Message</span>
          </button>
        </form>
      )}
    </div>
  );
}

export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
      title="Copy email to clipboard"
    >
      {copied ? (
        <>
          <Check className="w-3 h-3 text-emerald-600" />
          <span className="text-emerald-700">Copied</span>
        </>
      ) : (
        <>
          <Copy className="w-3 h-3 text-slate-400" />
          <span>Copy</span>
        </>
      )}
    </button>
  );
}
