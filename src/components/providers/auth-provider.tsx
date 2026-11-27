
"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";

const API_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5000/api/v1";

export default function AuthProvider({children,}: {
  children: React.ReactNode;
}) {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);
  const clearAuth = useAuthStore((state)=> state.clearAuth);
  const setAuth = useAuthStore((state)=> state.setAuth)
  useEffect(() => {
    initializeAuth();
    const accessToken = sessionStorage.getItem("accessToken");
    if(!accessToken){
        return;
    }
    const verifySession = async()=>{
        try{
            const response = await fetch(`${API_URL}/auth/me`,{
                method:"GET",
                headers:{
                    Authorization: `Bearer ${accessToken}`,
                },
            })
            if(!response.ok){
                clearAuth();
                return;
            }
            const result = await response.json();
            const user = result.data;
            if(!user){
                clearAuth();
                return;
            }
            setAuth(user, accessToken)
        }
        catch{
            clearAuth()
        }
    }
    void verifySession()

  }, [initializeAuth, clearAuth, setAuth]);

  return <>{children}</>;
}
