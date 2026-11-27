
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore, type AuthUser } from "@/store/auth.store";

export default function ProtectedRoute({children,allowedRoles}: {
  children: React.ReactNode;
   allowedRoles: readonly AuthUser["role"][];
}) {

  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const hasAccess = user ? allowedRoles.includes(user.role): false;

  useEffect(() => {
    if(!isInitialized){
      return;
    }
    if (!isAuthenticated || !user) {
      router.replace("/login");
    }
    if(!hasAccess){
      router.replace("/news")
    }
  }, [isInitialized, isAuthenticated, router,user,hasAccess]);

  if (!isInitialized || !isAuthenticated || !user || !hasAccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0]">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#C62828] border-t-transparent" />
          <p className="mt-4 text-sm text-[#737B87]">
            Verifying your session...
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
