"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Bookmark, BookOpen, Camera, CheckCircle2, ChevronRight, Clock3, Eye, EyeOff, Loader2, LockKeyhole, LogOut, Mail, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";
import { Playfair_Display, Source_Serif_4, Libre_Franklin } from "next/font/google";
import { useAuthStore } from "@/store/auth.store";
import { getCurrentUser, updateUserProfile, changeUserPassword, type UserProfile } from "@/services/user.service";

const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "700", "900"], style: ["normal", "italic"], variable: "--font-headline", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const libreFranklin = Libre_Franklin({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-label", display: "swap" });

const fHeadline = "font-[family-name:var(--font-headline)]";
const fBody = "font-[family-name:var(--font-body)]";
const fLabel = "font-[family-name:var(--font-label)]";

const fontVars = `${playfair.variable} ${sourceSerif.variable} ${libreFranklin.variable}`;
const LOGIN_REDIRECT = "/login?next=%2Fprofile";

const kickerClass = `${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#C62828]`;
const cardClass = "border border-[#E2E1D9] bg-white p-6 shadow-[0_18px_50px_rgba(20,36,58,0.05)] sm:p-8";
const inputClass = "w-full border border-[#D5D8DE] bg-[#FBFAF7] px-4 py-3.5 text-sm text-[#202733] outline-none transition placeholder:text-[#A0A5AD] focus:border-[#14243A] focus:bg-white focus:ring-1 focus:ring-[#14243A]";
const labelClass = `${fLabel} mb-2 block text-xs font-semibold text-[#202733]`;
const primaryButton = `${fLabel} inline-flex items-center justify-center gap-2 bg-[#C62828] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#A91F1F] disabled:cursor-not-allowed disabled:opacity-60`;
const secondaryButton = `${fLabel} inline-flex items-center justify-center gap-2 border border-[#14243A] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#14243A] transition hover:bg-[#14243A] hover:text-white disabled:cursor-not-allowed disabled:opacity-60`;

interface PasswordFieldConfig {
  id: string;
  label: string;
  value: string;
  setter: (value: string) => void;
  autoComplete: string;
}

const formatDate = (date?: string) => {
  if (!date) return "Not available";
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Not available";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" }).format(parsed);
};

const getInitials = (name: string) =>
  name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");

function DoubleRule({ light = false }: { light?: boolean }) {
  const color = light ? "bg-white/30" : "bg-[#14243A]";
  return (
    <div className="space-y-0.75">
      <div className={`h-0.5 ${color}`} />
      <div className={`h-px ${color}`} />
    </div>
  );
}

function SectionHeading({ label, title, description }: { label: string; title: string; description: string }) {
  return (
    <div className="mb-8 border-b border-[#DCD9D1] pb-5">
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-[#C62828]" />
        <p className={kickerClass}>{label}</p>
      </div>
      <h2 className={`${fHeadline} mt-3 text-2xl font-black tracking-tight text-[#14243A] sm:text-3xl`}>{title}</h2>
      <p className={`${fBody} mt-2 text-base italic leading-7 text-[#737B87]`}>{description}</p>
    </div>
  );
}

function SidebarHeading({ title }: { title: string }) {
  return (
    <div className="mb-5 flex items-center gap-3 border-b-[3px] border-double border-[#14243A] pb-3">
      <span className="h-5 w-1 bg-[#C62828]" />
      <h2 className={`${fHeadline} text-lg font-black tracking-tight text-[#14243A]`}>{title}</h2>
    </div>
  );
}

function Notice({ type, message }: { type: "success" | "error"; message: string }) {
  const isSuccess = type === "success";
  return (
    <div
      role={isSuccess ? "status" : "alert"}
      className={`flex items-start gap-3 border border-l-4 px-4 py-3 text-sm ${
        isSuccess ? "border-emerald-200 border-l-emerald-600 bg-emerald-50 text-emerald-700" : "border-red-200 border-l-[#C62828] bg-red-50 text-red-700"
      }`}
    >
      {isSuccess ? <CheckCircle2 size={17} className="mt-0.5 shrink-0" /> : <ShieldCheck size={17} className="mt-0.5 shrink-0" />}
      <span>{message}</span>
    </div>
  );
}

function Avatar({ src, name, alt, className }: { src?: string | null; name: string; alt: string; className: string }) {
  return (
    <div className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-black ${className}`}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="h-full w-full object-cover" onError={(event) => { event.currentTarget.style.display = "none"; }} />
      ) : (
        <span className={fHeadline}>{getInitials(name)}</span>
      )}
    </div>
  );
}

function ProfileHeader() {
  return (
    <header className="border-b border-[#DCD9D1] bg-[#F7F5F0]">
      <div className="border-b border-[#E2E1D9]">
        <div className={`${fLabel} mx-auto flex max-w-7xl items-center justify-between px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#737B87] sm:px-6`}>
          <Link href="/news" className="inline-flex items-center gap-2 transition hover:text-[#C62828]">
            <ArrowLeft size={13} />
            Back to Newsroom
          </Link>
          <div className="flex items-center gap-5">
            <Link href="/saved" className="inline-flex items-center gap-2 text-[#14243A] transition hover:text-[#C62828]">
              <Bookmark size={13} />
              Saved Articles
            </Link>
            <Link href="/personalized" className="inline-flex items-center gap-2 text-[#14243A] transition hover:text-[#C62828]">
              <Bookmark size={13} />
              personalized Feed
            </Link>
            <span className="hidden items-center gap-2 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C62828]" />
              Reader membership
            </span>
          </div>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-8 text-center sm:px-6">
        <Link href="/news" className={`${fHeadline} block text-3xl font-black tracking-tight text-[#14243A] sm:text-5xl`}>
          THE DAILY<span className="text-[#C62828]"> CHRONICLE</span>
        </Link>
        <p className={`${fBody} mt-2 text-sm italic text-[#737B87]`}>Independent Journalism · Informed Perspectives</p>
      </div>
      <div className="mx-auto max-w-7xl px-4 sm:px-6"><DoubleRule /></div>
    </header>
  );
}

function PageIntro() {
  return (
    <div className="mb-10 border-b-[3px] border-double border-[#14243A] pb-7">
      <div className="flex items-center gap-3">
        <span className="h-px w-8 bg-[#C62828]" />
        <p className={`${kickerClass} tracking-[0.25em]`}>Your reader account</p>
      </div>
      <h1 className={`${fHeadline} mt-3 text-4xl font-black tracking-tight text-[#14243A] sm:text-5xl`}>My Profile</h1>
      <p className={`${fBody} mt-3 max-w-2xl text-lg italic leading-8 text-[#737B87]`}>
        Manage your personal information and account security in one place.
      </p>
    </div>
  );
}

function ProfileHero({ profile, memberSince }: { profile: UserProfile; memberSince: string }) {
  return (
    <section className="relative overflow-hidden bg-[#14243A] p-6 text-white shadow-[0_30px_80px_rgba(20,36,58,0.22)] sm:p-10">
      <span className="absolute left-0 top-0 h-1 w-28 bg-[#C62828]" />
      <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border border-white/10 sm:h-80 sm:w-80" />
      <div className="absolute -right-2 top-10 h-44 w-44 rounded-full border border-white/10 sm:h-56 sm:w-56" />
      <div className="relative flex flex-col gap-7 sm:flex-row sm:items-center">
        <Avatar src={profile.profileImage} name={profile.name} alt={`${profile.name}'s profile`} className="h-28 w-28 border-4 border-white/20 bg-[#D9A39D] text-4xl text-[#14243A]" />
        <div className="min-w-0 flex-1">
          <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.24em] text-[#D9A39D]`}>Welcome to your newsroom</p>
          <h2 className={`${fHeadline} mt-2 wrap-break-words text-3xl font-black leading-tight sm:text-5xl`}>{profile.name}</h2>
          <p className="mt-3 flex items-center gap-2 break-all text-sm text-white/65">
            <Mail size={14} />
            {profile.email}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className={`${fLabel} border border-white/20 bg-white/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em]`}>{profile.role}</span>
            <span className={`${fLabel} border border-emerald-300/30 bg-emerald-300/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-emerald-200`}>{profile.status}</span>
          </div>
        </div>
        <div className="border-t border-white/15 pt-5 sm:border-l sm:border-t-0 sm:pl-9 sm:pt-0">
          <p className={`${fLabel} text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45`}>Member since</p>
          <p className={`${fHeadline} mt-2 text-xl font-bold italic text-white`}>{memberSince}</p>
        </div>
      </div>
    </section>
  );
}

function QuickLink({ href, icon: Icon, title, text, featured = false }: { href: string; icon: LucideIcon; title: string; text: string; featured?: boolean }) {
  return (
    <Link
      href={href}
      className={`group relative flex items-center justify-between gap-4 border p-5 transition duration-300 hover:-translate-y-0.5 ${
        featured ? "border-[#C62828] bg-[#FCEEEE]" : "border-[#E2E1D9] bg-white hover:border-[#C62828]"
      }`}
    >
      {featured && <span className="absolute left-0 top-0 h-1 w-16 bg-[#C62828]" />}
      <div className="flex items-center gap-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center ${featured ? "bg-[#C62828] text-white" : "bg-[#F7F5F0] text-[#C62828]"}`}>
          <Icon size={20} />
        </div>
        <div className="min-w-0">
          <h3 className={`${fHeadline} text-lg font-bold leading-snug text-[#14243A]`}>{title}</h3>
          <p className={`${fBody} mt-0.5 text-sm italic text-[#737B87]`}>{text}</p>
        </div>
      </div>
      <ChevronRight size={20} className="shrink-0 text-[#9299A3] transition group-hover:translate-x-1 group-hover:text-[#C62828]" />
    </Link>
  );
}

function QuickLinks() {
  return (
    <nav aria-label="Account shortcuts" className="mt-6 grid gap-4 md:grid-cols-3">
      <QuickLink featured href="/saved" icon={Bookmark} title="Saved Articles" text="Your bookmarked stories" />
      <QuickLink href="#personal-information" icon={UserRound} title="Personal information" text="Name and photograph" />
      <QuickLink href="#account-security" icon={LockKeyhole} title="Security" text="Change your password" />
    </nav>
  );
}

interface PersonalInfoProps {
  profile: UserProfile;
  name: string;
  profileImage: string;
  loading: boolean;
  error: string;
  message: string;
  onNameChange: (value: string) => void;
  onImageChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onReset: () => void;
}

function PersonalInfoSection({ profile, name, profileImage, loading, error, message, onNameChange, onImageChange, onSubmit, onReset }: PersonalInfoProps) {
  return (
    <section id="personal-information" className={`${cardClass} scroll-mt-6`}>
      <SectionHeading label="Account details" title="Personal information" description="Update the information associated with your reader account." />
      <form onSubmit={onSubmit} className="space-y-6">
        <div className="flex flex-col items-start gap-5 border border-[#EEEBE3] bg-[#FBFAF7] p-5 sm:flex-row sm:items-center">
          <Avatar src={profileImage.trim() || null} name={name || profile.name} alt="Profile preview" className="h-20 w-20 border border-[#E2E1D9] bg-[#F0EDE6] text-2xl text-[#14243A]" />
          <div>
            <p className={`${fLabel} text-xs font-bold text-[#14243A]`}>Profile photograph</p>
            <p className={`${fBody} mt-1 text-sm italic text-[#737B87]`}>Add an image using a publicly accessible image URL.</p>
          </div>
        </div>
        <div>
          <label htmlFor="profileImage" className={`${labelClass} flex items-center gap-2`}>
            <Camera size={14} className="text-[#C62828]" />
            Profile image URL
          </label>
          <input id="profileImage" type="url" value={profileImage} onChange={(event) => onImageChange(event.target.value)} placeholder="https://example.com/profile.jpg" className={inputClass} />
        </div>
        <div>
          <label htmlFor="name" className={labelClass}>Full name</label>
          <input id="name" type="text" minLength={2} maxLength={100} required value={name} onChange={(event) => onNameChange(event.target.value)} className={inputClass} placeholder="Enter your full name" />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email address</label>
          <input id="email" type="email" value={profile.email} readOnly className={`${inputClass} cursor-not-allowed bg-[#F4F2ED] text-[#737B87]`} />
          <p className="mt-2 text-[11px] text-[#9299A3]">Email address cannot be changed here.</p>
        </div>
        {error && <Notice type="error" message={error} />}
        {message && <Notice type="success" message={message} />}
        <div className="flex flex-wrap gap-3 border-t border-[#E8E5DF] pt-6">
          <button type="submit" disabled={loading} className={primaryButton}>
            {loading ? (<><Loader2 size={15} className="animate-spin" />Saving...</>) : (<>Save changes<ArrowUpRight size={15} /></>)}
          </button>
          <button type="button" onClick={onReset} className={secondaryButton}>Reset</button>
        </div>
      </form>
    </section>
  );
}

interface PasswordSectionProps {
  fields: PasswordFieldConfig[];
  showPasswords: boolean;
  loading: boolean;
  error: string;
  message: string;
  onToggleShow: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function PasswordSection({ fields, showPasswords, loading, error, message, onToggleShow, onSubmit }: PasswordSectionProps) {
  return (
    <section id="account-security" className={`${cardClass} scroll-mt-6`}>
      <SectionHeading label="Security" title="Change password" description="Choose a strong password to help protect your account." />
      <form onSubmit={onSubmit} className="space-y-5">
        {fields.map((field) => (
          <div key={field.id}>
            <label htmlFor={field.id} className={labelClass}>{field.label}</label>
            <div className="relative">
              <input
                id={field.id}
                type={showPasswords ? "text" : "password"}
                autoComplete={field.autoComplete}
                required
                value={field.value}
                onChange={(event) => field.setter(event.target.value)}
                className={`${inputClass} pr-12`}
                placeholder={`Enter ${field.label.toLowerCase()}`}
              />
              <button type="button" onClick={onToggleShow} aria-label={showPasswords ? "Hide passwords" : "Show passwords"} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#737B87] transition hover:text-[#14243A]">
                {showPasswords ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
        ))}
        <div className="border border-[#E2E1D9] border-l-4 border-l-[#C62828] bg-[#F7F5F0] p-5">
          <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.18em] text-[#14243A]`}>Password requirements</p>
          <ul className="mt-3 grid gap-2 text-xs text-[#737B87] sm:grid-cols-2">
            {["At least 8 characters", "Uppercase and lowercase letters", "At least one number", "At least one special character"].map((rule) => (
              <li key={rule} className="flex items-center gap-2">
                <span className="h-1 w-1 bg-[#C62828]" />
                {rule}
              </li>
            ))}
          </ul>
        </div>
        {error && <Notice type="error" message={error} />}
        {message && <Notice type="success" message={message} />}
        <div className="border-t border-[#E8E5DF] pt-6">
          <button type="submit" disabled={loading} className={primaryButton}>
            {loading ? (<><Loader2 size={15} className="animate-spin" />Updating...</>) : (<><LockKeyhole size={15} />Update password</>)}
          </button>
        </div>
      </form>
    </section>
  );
}

function SummaryItem({ icon: Icon, label, value, capitalize = false }: { icon: LucideIcon; label: string; value: string; capitalize?: boolean }) {
  return (
    <div className="flex items-start gap-3 border-b border-[#EEEBE3] pb-4 last:border-0 last:pb-0">
      <Icon size={17} className="mt-0.5 text-[#C62828]" />
      <div>
        <p className={`${fLabel} text-[9px] font-bold uppercase tracking-wider text-[#9299A3]`}>{label}</p>
        <p className={`mt-1 text-sm font-semibold text-[#14243A] ${capitalize ? "capitalize" : ""}`}>{value}</p>
      </div>
    </div>
  );
}

function AccountSummary({ profile, memberSince }: { profile: UserProfile; memberSince: string }) {
  return (
    <section className="border border-[#E2E1D9] bg-white p-6 shadow-[0_18px_50px_rgba(20,36,58,0.05)]">
      <SidebarHeading title="Account summary" />
      <div className="space-y-4">
        <SummaryItem icon={UserRound} label="Account role" value={profile.role} capitalize />
        <SummaryItem icon={ShieldCheck} label="Account status" value={profile.status} capitalize />
        <SummaryItem icon={Clock3} label="Joined" value={memberSince} />
        <SummaryItem icon={BookOpen} label="Membership" value="Free reader account" />
      </div>
    </section>
  );
}

function KeepExploring() {
  return (
    <section className="relative overflow-hidden bg-[#14243A] p-6 text-white">
      <span className="absolute left-0 top-0 h-1 w-20 bg-[#C62828]" />
      <p className={`${fLabel} text-[10px] font-bold uppercase tracking-[0.22em] text-[#D9A39D]`}>Keep exploring</p>
      <h2 className={`${fHeadline} mt-3 text-2xl font-black leading-tight`}>
        Stories that<span className="font-normal italic text-[#D9A39D]"> matter.</span>
      </h2>
      <p className={`${fBody} mt-3 text-base leading-7 text-white/65`}>Continue discovering meaningful journalism and informed perspectives.</p>
      <Link href="/news" className={`${fLabel} mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:text-[#D9A39D]`}>
        Explore the newsroom
        <ArrowUpRight size={14} />
      </Link>
    </section>
  );
}

function SignOutCard({ loading, onLogout }: { loading: boolean; onLogout: () => void }) {
  return (
    <section className="border border-red-200 bg-white p-6">
      <div className="flex items-center gap-3">
        <LogOut size={18} className="text-[#C62828]" />
        <h2 className={`${fHeadline} text-lg font-bold text-[#14243A]`}>Sign out</h2>
      </div>
      <p className={`${fBody} mt-3 text-sm italic leading-7 text-[#737B87]`}>Sign out of your reader account on this browser.</p>
      <button type="button" onClick={onLogout} disabled={loading} className={`${fLabel} mt-5 inline-flex w-full items-center justify-center gap-2 border border-red-200 px-4 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#C62828] transition hover:bg-red-50 disabled:opacity-60`}>
        {loading ? (<><Loader2 size={15} className="animate-spin" />Signing out...</>) : (<><LogOut size={15} />Sign out</>)}
      </button>
    </section>
  );
}

function ProfileFooter() {
  return (
    <footer className="mt-16 bg-[#14243A] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6">
        <h2 className={`${fHeadline} text-2xl font-black`}>
          THE DAILY<span className="text-[#D84A4A]"> CHRONICLE</span>
        </h2>
        <p className={`${fBody} mt-2 text-sm italic text-white/60`}>Independent journalism. Informed perspectives.</p>
        <div className="mx-auto mt-8 max-w-xs"><DoubleRule light /></div>
        <p className={`${fLabel} mt-6 text-[10px] tracking-wider text-white/40`}>© 2026 The Daily Chronicle. All rights reserved.</p>
      </div>
    </footer>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { user: storedUser, accessToken, isInitialized, initializeAuth, setAuth, clearAuth, logout } = useAuthStore();

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const [name, setName] = useState("");
  const [profileImage, setProfileImage] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    if (!isInitialized) initializeAuth();
  }, [isInitialized, initializeAuth]);

  const loadProfile = useCallback(async () => {
    const token = accessToken ?? (typeof window !== "undefined" ? sessionStorage.getItem("accessToken") : null);

    if (!token) {
      router.replace(LOGIN_REDIRECT);
      return;
    }

    try {
      setPageLoading(true);
      setPageError("");

      const result = await getCurrentUser(token);

      setProfile(result);
      setName(result.name);
      setProfileImage(result.profileImage ?? "");
      setAuth(result, token);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load profile.";

      setPageError(message);

      if (message.toLowerCase().includes("token") || message.toLowerCase().includes("unauthorized")) {
        clearAuth();
        router.replace(LOGIN_REDIRECT);
      }
    } finally {
      setPageLoading(false);
    }
  }, [accessToken, clearAuth, router, setAuth]);

  useEffect(() => {
    if (isInitialized) loadProfile();
  }, [isInitialized, loadProfile]);

  const handleProfileUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setProfileError("");
    setProfileMessage("");

    const token = accessToken ?? sessionStorage.getItem("accessToken");

    if (!token) {
      router.replace(LOGIN_REDIRECT);
      return;
    }

    const trimmedName = name.trim();
    const trimmedImage = profileImage.trim();

    if (trimmedName.length < 2) {
      setProfileError("Name must contain at least 2 characters.");
      return;
    }

    if (trimmedImage && !/^https?:\/\/.+/i.test(trimmedImage)) {
      setProfileError("Please enter a valid HTTP or HTTPS image URL.");
      return;
    }

    try {
      setProfileLoading(true);

      const updatedUser = await updateUserProfile(token, { name: trimmedName, profileImage: trimmedImage || null });

      setProfile(updatedUser);
      setName(updatedUser.name);
      setProfileImage(updatedUser.profileImage ?? "");
      setAuth(updatedUser, token);
      setProfileMessage("Your profile has been updated successfully.");
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Unable to update your profile.");
    } finally {
      setProfileLoading(false);
    }
  };

  const handlePasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError("");
    setPasswordMessage("");

    const token = accessToken ?? sessionStorage.getItem("accessToken");

    if (!token) {
      router.replace(LOGIN_REDIRECT);
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordError("Your new password must be different from your current password.");
      return;
    }

    try {
      setPasswordLoading(true);

      await changeUserPassword(token, { currentPassword, newPassword, confirmPassword });

      setPasswordMessage("Password changed successfully. Please sign in again.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      clearAuth();
      router.replace("/login");
    } catch (error) {
      setPasswordError(error instanceof Error ? error.message : "Unable to change your password.");
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);
      await logout();
      router.replace("/login");
    } catch (error) {
      setPageError(error instanceof Error ? error.message : "Unable to sign out.");
    } finally {
      setLogoutLoading(false);
    }
  };

  const handleReset = () => {
    if (!profile) return;
    setName(profile.name);
    setProfileImage(profile.profileImage ?? "");
    setProfileError("");
    setProfileMessage("");
  };

  if (!isInitialized || pageLoading) {
    return (
      <main className={`${fontVars} flex min-h-screen items-center justify-center bg-[#F7F5F0]`}>
        <div className={`${fLabel} flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#737B87]`}>
          <Loader2 className="animate-spin text-[#C62828]" size={20} />
          Loading your reader profile...
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className={`${fontVars} min-h-screen bg-[#F7F5F0] px-5 py-20`}>
        <div className="mx-auto max-w-xl border border-[#E2E1D9] bg-white p-10 text-center shadow-[0_18px_50px_rgba(20,36,58,0.05)]">
          <UserRound size={34} className="mx-auto text-[#C62828]" />
          <h1 className={`${fHeadline} mt-4 text-2xl font-black text-[#14243A]`}>Unable to load your profile</h1>
          <p className={`${fBody} mt-3 text-base italic leading-7 text-[#737B87]`}>{pageError || "Please sign in to view your account."}</p>
          <Link href="/login" className={`${primaryButton} mt-6`}>
            Sign in <ArrowUpRight size={15} />
          </Link>
        </div>
      </main>
    );
  }

  const memberSince = formatDate(profile.createdAt);

  const passwordFields: PasswordFieldConfig[] = [
    { id: "currentPassword", label: "Current password", value: currentPassword, setter: setCurrentPassword, autoComplete: "current-password" },
    { id: "newPassword", label: "New password", value: newPassword, setter: setNewPassword, autoComplete: "new-password" },
    { id: "confirmPassword", label: "Confirm new password", value: confirmPassword, setter: setConfirmPassword, autoComplete: "new-password" },
  ];

  return (
    <main className={`${fontVars} ${fBody} min-h-screen bg-[#F7F5F0] text-[#202733]`}>
      <ProfileHeader />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <PageIntro />
        {pageError && <div className="mb-7"><Notice type="error" message={pageError} /></div>}
        <ProfileHero profile={profile} memberSince={memberSince} />
        <QuickLinks />
        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-8">
            <PersonalInfoSection
              profile={profile}
              name={name}
              profileImage={profileImage}
              loading={profileLoading}
              error={profileError}
              message={profileMessage}
              onNameChange={setName}
              onImageChange={setProfileImage}
              onSubmit={handleProfileUpdate}
              onReset={handleReset}
            />
            <PasswordSection
              fields={passwordFields}
              showPasswords={showPasswords}
              loading={passwordLoading}
              error={passwordError}
              message={passwordMessage}
              onToggleShow={() => setShowPasswords((value) => !value)}
              onSubmit={handlePasswordChange}
            />
          </div>
          <aside className="space-y-7 lg:sticky lg:top-6">
            <AccountSummary profile={profile} memberSince={memberSince} />
            <KeepExploring />
            <SignOutCard loading={logoutLoading} onLogout={handleLogout} />
          </aside>
        </div>
      </div>
      <ProfileFooter />
    </main>
  );
}