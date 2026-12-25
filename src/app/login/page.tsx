"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Shield } from "lucide-react";
import { loginSchema } from "@/lib/validators";
import { useMonarchStore } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type LoginValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const router = useRouter();
  const setUser = useMonarchStore((s) => s.setUser);
  const pushToast = useMonarchStore((s) => s.pushToast);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginValues) => {
    setError(null);
    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        const { data: authData, error: authErr } = await supabase.auth.signInWithPassword({
          email: data.email,
          password: data.password,
        });
        if (authErr) {
          setError(authErr.message);
          return;
        }
        if (authData.user) {
          setUser({
            id: authData.user.id,
            email: authData.user.email || data.email,
            full_name: authData.user.user_metadata?.full_name || data.email.split("@")[0],
            role: data.email.toLowerCase().includes("admin") ? "admin" : "customer",
            created_at: authData.user.created_at,
          });
          pushToast("Signed in", data.email, "accent");
          router.push("/account");
          return;
        }
      }
    }

    // Concept Demo Auth Mode
    const isAdmin = data.email.toLowerCase().startsWith("admin@");
    setUser({
      id: isAdmin ? "demo-admin" : "demo-customer",
      email: data.email,
      full_name: isAdmin ? "Studio Director" : data.email.split("@")[0],
      role: isAdmin ? "admin" : "customer",
      created_at: new Date().toISOString(),
    });
    pushToast(
      "Signed in (Demo Mode)",
      isAdmin ? "Admin console unlocked." : `Welcome, ${data.email}`,
      "accent"
    );
    router.push(isAdmin ? "/admin" : "/account");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4 pt-24 pb-20">
      <div className="w-full max-w-md border border-hairline bg-void p-8 sm:p-10">
        <p className="font-tech-meta text-acid">MEMBER ACCESS</p>
        <h1 className="mt-2 font-display text-4xl uppercase text-bone">Sign In</h1>

        {!isSupabaseConfigured && (
          <div className="mt-5 flex items-start gap-2.5 border border-acid/40 bg-obsidian p-3 text-xs text-silver">
            <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-acid" />
            <p>
              Running in Concept Demo Auth Mode. Use any email to enter Account, or start with{" "}
              <code className="text-acid">admin@</code> to preview the Admin Console.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Email</label>
            <input
              {...register("email")}
              type="email"
              placeholder="name@monarchstudio.com"
              className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Password</label>
            <input
              {...register("password")}
              type="password"
              placeholder="••••••"
              className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
            />
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 bg-acid py-3.5 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone disabled:opacity-60"
          >
            Enter Account <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-mist">
          New to MONARCH STUDIO?{" "}
          <Link href="/register" className="text-acid hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
