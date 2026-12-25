"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight } from "lucide-react";
import { registerSchema } from "@/lib/validators";
import { useMonarchStore } from "@/lib/store";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type RegisterValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const setUser = useMonarchStore((s) => s.setUser);
  const pushToast = useMonarchStore((s) => s.pushToast);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterValues) => {
    setError(null);
    if (isSupabaseConfigured) {
      const supabase = createClient();
      if (supabase) {
        const { data: authData, error: authErr } = await supabase.auth.signUp({
          email: data.email,
          password: data.password,
          options: { data: { full_name: data.fullName } },
        });
        if (authErr) {
          setError(authErr.message);
          return;
        }
        if (authData.user) {
          setUser({
            id: authData.user.id,
            email: data.email,
            full_name: data.fullName,
            role: "customer",
            created_at: new Date().toISOString(),
          });
          pushToast("Account created", "Welcome to MONARCH STUDIO.", "accent");
          router.push("/account");
          return;
        }
      }
    }

    setUser({
      id: `demo-${Date.now()}`,
      email: data.email,
      full_name: data.fullName,
      role: "customer",
      created_at: new Date().toISOString(),
    });
    pushToast("Account created (Demo Mode)", `Welcome, ${data.fullName}.`, "accent");
    router.push("/account");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-obsidian px-4 pt-24 pb-20">
      <div className="w-full max-w-md border border-hairline bg-void p-8 sm:p-10">
        <p className="font-tech-meta text-acid">JOIN ARCHIVE</p>
        <h1 className="mt-2 font-display text-4xl uppercase text-bone">Create Account</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Full Name</label>
            <input
              {...register("fullName")}
              placeholder="Alex Mercer"
              className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
            />
            {errors.fullName && <p className="mt-1 text-xs text-red-400">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Email</label>
            <input
              {...register("email")}
              type="email"
              placeholder="name@domain.com"
              className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Password</label>
            <input
              {...register("password")}
              type="password"
              placeholder="Min 8 characters"
              className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
            />
            {errors.password && <p className="mt-1 text-xs text-red-400">{errors.password.message}</p>}
          </div>
          <div>
            <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Confirm Password</label>
            <input
              {...register("confirmPassword")}
              type="password"
              placeholder="Repeat password"
              className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-red-400">{errors.confirmPassword.message}</p>
            )}
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 bg-acid py-3.5 font-tech-meta font-semibold text-obsidian transition-colors hover:bg-bone disabled:opacity-60"
          >
            Register <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-mist">
          Already have access?{" "}
          <Link href="/login" className="text-acid hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
