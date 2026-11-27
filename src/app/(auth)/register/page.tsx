
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {ArrowRight,ArrowUpRight,Check,Eye,EyeOff,Loader2,Newspaper,ShieldCheck,} from "lucide-react";
import {Playfair_Display,Source_Serif_4,Libre_Franklin,} from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  style: ["normal", "italic"],
  variable: "--font-headline",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const libreFranklin = Libre_Franklin({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-label",
  display: "swap",
});

const fHeadline = "font-[family-name:var(--font-headline)]";
const fLabel = "font-[family-name:var(--font-label)]";

const delay = (ms: number) => ({animationDelay: `${ms}ms`,});
const tickerItems = [
  "Independent reporting you can trust",
  "In-depth stories from around the world",
  "Expert perspectives, every day",
  "Join readers who stay informed",
];
const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");


  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const passwordChecks = [
    {
      label: "At least 8 characters",
      valid: password.length >= 8,
    },
    {
      label: "One uppercase letter",
      valid: /[A-Z]/.test(password),
    },
    {
      label: "One lowercase letter",
      valid: /[a-z]/.test(password),
    },
    {
      label: "One number",
      valid: /[0-9]/.test(password),
    },
    {
      label: "One special character",
      valid: /[^A-Za-z0-9]/.test(password),
    },
    {
      label: "Maximum 72 UTF-8 bytes",
      valid: new TextEncoder().encode(password).length <= 72,
    },
  ];
  const passwordStrength = passwordChecks.filter((item) => item.valid).length;

  const handleRegister = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!passwordChecks.every((item) => item.valid)) {
      setError("Please satisfy all password requirements.");
      return;
    }
    if (!acceptedTerms) {
      setError("Please accept the terms to continue.");
      return;
    }
    if (!API_URL) {
      setError("API configuration is missing.");
      return;
    }
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(
          result.message || "Unable to create your account."
        );
      }
      setSuccess(
        "Your account has been created successfully. You can now sign in."
      );
      // Reset form
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setAcceptedTerms(false);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <main
      className={`
        ${playfair.variable}
        ${sourceSerif.variable}
        ${libreFranklin.variable}
        font-(family-name:--font-body)
        min-h-screen
        grid
        lg:grid-cols-[0.95fr_1.05fr]
        bg-[#F7F5F0]
      `}
    >
      <section className="relative hidden min-h-screen flex-col justify-between overflow-hidden bg-[#14243A] px-12 py-10 lg:flex xl:px-16">
        {/* Animated newspaper grid */}
        <div
          className="dc-grid absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.3) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        {/* Orbiting editorial rings */}
        <div className="dc-orbit absolute -right-40 top-1/4 h-125 w-125 rounded-full border border-white/10">
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#C62828]" />
        </div>
        <div className="dc-orbit-r absolute -right-20 top-[32%] h-85 w-85 rounded-full border border-white/10">
          <span className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#D9A39D]" />
        </div>
        <header className="dc-rise relative z-10">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center bg-[#C62828]">
              <Newspaper className="h-6 w-6 text-white" />
            </div>
            <div>
              <p className={`${fHeadline} text-xl font-black tracking-wide text-white`}>
                THE DAILY CHRONICLE
              </p>
              <p
                className={`${fLabel} flex items-center gap-2 text-[9px] font-medium tracking-[0.28em] text-white/50`}
              >
                <span className="dc-live h-1.5 w-1.5 rounded-full bg-[#C62828]" />
                INDEPENDENT JOURNALISM
              </p>
            </div>
          </div>
        </header>
        <div className="relative z-10 max-w-xl py-16">
          {/* Section Label */}
          <div className="mb-6 flex items-center gap-3">
            <span
              className="dc-line-x h-px w-10 bg-[#C94A45]"
              style={delay(300)}
            />
            <span
              className={`${fLabel} dc-rise text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E5A09A]`}
              style={delay(400)}
            >
              Journalism that matters
            </span>
          </div>
          <h1
            className={`${fHeadline} text-5xl font-black leading-[1.2] tracking-tight text-white xl:text-6xl`}
          >
            <span className="block overflow-hidden pb-1">
              <span
                className="dc-reveal block"
                style={delay(500)}
              >
                The world is changing.
              </span>
            </span>
            <span className="mt-2 block overflow-hidden pb-2">
              <span
                className="dc-reveal block font-normal italic text-[#D9A39D]"
                style={delay(750)}
              >
                Stay informed.
              </span>
            </span>
          </h1>
          <p
            className="dc-rise mt-7 max-w-md text-base leading-8 text-slate-300"
            style={delay(1000)}
          >
            Discover journalism that goes beyond the headlines.
            Explore meaningful reporting, diverse perspectives,
            and stories that shape our world.
          </p>
          <div className="mt-12 border-t border-white/15 pt-7">
            <p
              className={`${fLabel} dc-rise mb-5 text-[10px] font-semibold tracking-[0.24em] text-white/45`}
              style={delay(1150)}
            >
              THE VALUE OF INFORMED READING
            </p>
            <div className="space-y-5">
              {[
                "Independent and credible reporting",
                "In-depth stories and expert perspectives",
                "News that helps you understand the bigger picture",
              ].map((item, index) => (
                <div
                  key={item}
                  className="dc-rise flex items-center gap-3"
                  style={delay(1300 + index * 150)}
                >
                  <Check className="h-4 w-4 shrink-0 text-[#D9A39D]" />
                  <span className="text-sm text-slate-200">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div
          className="dc-rise relative z-10 mb-6 flex items-stretch overflow-hidden border border-white/15 bg-white/4"
          style={delay(1700)}
        >
          <div
            className={`${fLabel} relative z-10 flex shrink-0 items-center gap-2 bg-[#C62828] px-4 py-2 text-[10px] font-bold tracking-[0.2em] text-white`}
          >
            <span className="dc-live h-1.5 w-1.5 rounded-full bg-white" />
            LIVE
          </div>
          <div className="relative flex-1 overflow-hidden">
            <div className="dc-ticker flex w-max items-center whitespace-nowrap py-2">
              {[...tickerItems, ...tickerItems].map(
                (text, index) => (
                  <span
                    key={index}
                    className={`${fLabel} flex items-center text-[11px] tracking-wide text-white/70`}
                  >
                    <span className="mx-6 text-[#C94A45]">
                      &#9632;
                    </span>
                    {text}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
        <footer
          className={`${fLabel} relative z-10 flex items-center justify-between border-t border-white/15 pt-6 text-[10px] font-medium tracking-wider text-white/45`}
        >
          <span>INDEPENDENT. INFORMED. INSIGHTFUL.</span>
          <span>EST. 2026</span>
        </footer>

      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-10 lg:px-12">
        <div className="w-full max-w-117.5">
          <div className="dc-rise mb-9 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center bg-[#C62828]">
              <Newspaper className="h-5 w-5 text-white" />
            </div>
            <span
              className={`${fHeadline} text-lg font-black text-[#14243A]`}
            >
              THE DAILY CHRONICLE
            </span>
          </div>
          <div
            className="dc-rise mb-8"
            style={delay(100)}
          >
            <Link
              href="/"
              className={`${fLabel} inline-flex items-center gap-2 text-xs font-medium text-[#737B87] transition hover:text-[#C62828]`}
            >
              <ArrowRight className="h-3 w-3 rotate-180" />
              Back to homepage
            </Link>
          </div>
          <div
            className="dc-rise border border-[#E5E1D9] bg-white p-7 shadow-[0_18px_55px_rgba(20,36,58,0.06)] sm:p-9"
            style={delay(200)}
          >

            {/* Card Heading */}
            <div className="mb-7">
              <div className="mb-5 flex items-center gap-2">
                <span
                  className="dc-line-y h-6 w-1 bg-[#C62828]"
                  style={delay(500)}
                />
                <span
                  className={`${fLabel} dc-rise text-[10px] font-bold tracking-[0.22em] text-[#737B87]`}
                  style={delay(600)}
                >
                  READER MEMBERSHIP
                </span>
              </div>
              <h2
                className={`${fHeadline} text-3xl font-bold tracking-tight text-[#14243A]`}
              >
                <span className="block overflow-hidden pb-1">
                  <span
                    className="dc-reveal block"
                    style={delay(650)}
                  >
                    Create your account.
                  </span>
                </span>
              </h2>
              <p
                className="dc-rise mt-3 text-sm leading-6 text-[#737B87]"
                style={delay(850)}
              >
                Join our community of informed readers.
                Your perspective begins here.
              </p>
              <div className="mt-5 space-y-0.75">
                <div
                  className="dc-line-x h-px bg-[#14243A]"
                  style={delay(900)}
                />
                <div
                  className="dc-line-x h-0.5 bg-[#14243A]"
                  style={delay(1000)}
                />
              </div>
            </div>
            {/* Registration Form */}
            <form onSubmit={handleRegister}className="space-y-5">
              <div className="dc-rise" style={delay(950)}>
                <label
                  htmlFor="name"
                  className={`${fLabel} mb-2 block text-xs font-semibold text-[#202733]`}
                >
                  Full name
                </label>
                <input
                  id="name"
                  type="text"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your full name"
                  className="w-full border border-[#D5D8DE] bg-white px-4 py-3 text-sm text-[#202733] outline-none transition placeholder:text-[#A0A5AD] focus:border-[#14243A] focus:ring-1 focus:ring-[#14243A]"
                />
              </div>
              <div
                className="dc-rise"
                style={delay(1050)}
              >
                <label
                  htmlFor="email"
                  className={`${fLabel} mb-2 block text-xs font-semibold text-[#202733]`}
                >
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full border border-[#D5D8DE] bg-white px-4 py-3 text-sm text-[#202733] outline-none transition placeholder:text-[#A0A5AD] focus:border-[#14243A] focus:ring-1 focus:ring-[#14243A]"
                />
              </div>
              <div className="dc-rise" style={delay(1150)}>
                <div className="mb-2 flex items-center justify-between">
                  <label
                    htmlFor="password"
                    className={`${fLabel} text-xs font-semibold text-[#202733]`}
                  >
                    Password
                  </label>
                  {password.length > 0 && (
                    <span
                      className={`${fLabel} text-[10px] font-semibold ${
                        passwordStrength === 6
                          ? "text-emerald-600"
                          : "text-[#C62828]"
                      }`}
                    >
                      {passwordStrength}/6 requirements
                    </span>
                  )}

                </div>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Create a strong password"
                    className="w-full border border-[#D5D8DE] bg-white px-4 py-3 pr-12 text-sm text-[#202733] outline-none transition placeholder:text-[#A0A5AD] focus:border-[#14243A] focus:ring-1 focus:ring-[#14243A]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#737B87] hover:text-[#14243A]"
                  >
                    {showPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>
                </div>
                <div
                  className="mt-3 grid grid-cols-6 gap-1"
                  aria-hidden="true"
                >
                  {passwordChecks.map((item, index) => (
                    <span
                      key={index}
                      className={`h-0.75 transition-all duration-500 ${
                        index < passwordStrength
                          ? passwordStrength === 6
                            ? "bg-emerald-600"
                            : "bg-[#C62828]"
                          : "bg-[#E5E1D9]"
                      }`}
                      style={{
                        transitionDelay: `${index * 40}ms`,
                      }}
                    />
                  ))}
                </div>

                {/* Password Requirements */}
                <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
                  {passwordChecks.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center gap-2"
                    >
                      <Check
                        key={String(item.valid)}
                        size={12}
                        className={
                          item.valid
                            ? "dc-pop text-emerald-600"
                            : "text-[#B5B8BE]"
                        }
                      />
                      <span
                        className={`${fLabel} text-[10px] text-[#737B87]`}
                      >
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div
                className="dc-rise"
                style={delay(1250)}
              >
                <label
                  htmlFor="confirmPassword"
                  className={`${fLabel} mb-2 block text-xs font-semibold text-[#202733]`}
                >
                  Confirm password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={
                      showConfirmPassword ? "text" : "password"
                    }
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    placeholder="Re-enter your password"
                    className="w-full border border-[#D5D8DE] bg-white px-4 py-3 pr-12 text-sm text-[#202733] outline-none transition placeholder:text-[#A0A5AD] focus:border-[#14243A] focus:ring-1 focus:ring-[#14243A]"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#737B87] hover:text-[#14243A]"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={17} />
                    ) : (
                      <Eye size={17} />
                    )}
                  </button>

                </div>
              </div>

              <label
                className="dc-rise flex cursor-pointer items-start gap-3"
                style={delay(1350)}
              >
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(event) =>
                    setAcceptedTerms(event.target.checked)
                  }
                  className="mt-0.5 h-4 w-4 accent-[#C62828]"
                />

                <span className="text-xs leading-5 text-[#737B87]">
                  I agree to the terms of service and privacy policy.
                </span>
              </label>
              {error && (
                <div
                  key={error}
                  role="alert"
                  className="dc-shake border border-red-200 bg-red-50 px-4 py-3 text-xs leading-5 text-red-700"
                >
                  {error}
                </div>
              )}
              {success && (
                <div
                  role="status"
                  className="dc-rise relative overflow-hidden border border-emerald-200 bg-emerald-50 px-4 py-4 text-xs leading-5 text-emerald-700"
                >
                  <div className="pr-28">
                    {success}

                    <Link
                      href="/login"
                      className="ml-1 font-bold underline"
                    >
                      Sign in
                    </Link>
                  </div>
                  <span
                    className={`${fHeadline} dc-stamp absolute right-3 top-1/2 -translate-y-1/2 border-[3px] border-double border-[#C62828] px-2.5 py-1 text-[11px] font-black tracking-[0.2em] text-[#C62828]`}
                  >
                    PUBLISHED
                  </span>
                </div>
              )}
              <div
                className="dc-rise"
                style={delay(1450)}
              >
                <button
                  type="submit"
                  disabled={loading || Boolean(success)}
                  className={`${fLabel} dc-btn flex w-full items-center justify-center gap-3 bg-[#C62828] px-5 py-3.5 text-sm font-semibold text-white transition duration-200 hover:bg-[#A91F1F] focus:outline-none focus:ring-2 focus:ring-[#C62828] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60`}
                >

                  {loading ? (
                    <>
                      <Loader2
                        size={17}
                        className="animate-spin"
                      />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create reader account
                      <ArrowUpRight size={17} />
                    </>
                  )}

                </button>
              </div>

            </form>
            <div className="mt-7 border-t border-[#E8E5DF] pt-6 text-center">
              <p className="text-xs text-[#737B87]">
                Already a member?
                <Link
                  href="/login"
                  className="ml-1.5 font-bold text-[#C62828] hover:underline"
                >
                  Sign in to your account
                </Link>
              </p>
            </div>
          </div>
          <div
            className={`${fLabel} dc-rise mt-6 flex items-center justify-center gap-2 text-[10px] font-medium tracking-wide text-[#8A8F98]`}
            style={delay(1600)}
          >
            <ShieldCheck size={14} />
            YOUR INFORMATION IS PROTECTED
          </div>
          <p
            className={`${fLabel} dc-rise mt-3 text-center text-[10px] text-[#A0A5AD]`}
            style={delay(1700)}
          >
            © 2026 The Daily Chronicle. All rights reserved.
          </p>
        </div>
      </section>
    </main>
  );
}
