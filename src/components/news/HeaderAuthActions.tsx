
"use client";

import Link from "next/link";
import { useEffect } from "react";
import { UserRound, BrainCircuit } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";

export default function HeaderAuthActions() {
  const {
    isAuthenticated,
    isInitialized,
    initializeAuth,
  } = useAuthStore();

  useEffect(() => {
    if (!isInitialized) {
      initializeAuth();
    }
  }, [isInitialized, initializeAuth]);

  if (!isInitialized) {
    return <div className="h-6 w-24" aria-hidden="true" />;
  }

  return (
    <div className="flex shrink-0 items-center gap-4">
      {isAuthenticated ? (
        <>
          <Link
            href="/research"
            className="flex items-center gap-2 text-[#14243A] transition hover:text-[#C62828]"
          >
            <BrainCircuit size={16} />
            AI Research
          </Link>

          <Link
            href="/profile"
            className="flex items-center gap-2 text-[#14243A] transition hover:text-[#C62828]"
          >
            <UserRound size={14} />
            My Profile
          </Link>
        </>
      ) : (
        <>
          <Link
            href="/login"
            className="transition hover:text-[#C62828]"
          >
            Sign In
          </Link>

          <Link
            href="/register"
            className="border border-[#14243A] px-3 py-1 text-[#14243A] transition hover:border-[#C62828] hover:bg-[#C62828] hover:text-white"
          >
            Register
          </Link>
        </>
      )}
    </div>
  );
}
