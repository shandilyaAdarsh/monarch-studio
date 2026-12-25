"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { contactSchema } from "@/lib/validators";
import { useMonarchStore } from "@/lib/store";

type ContactValues = z.infer<typeof contactSchema>;

export default function ContactPage() {
  const addContactSubmission = useMonarchStore((s) => s.addContactSubmission);
  const pushToast = useMonarchStore((s) => s.pushToast);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema) });

  const onSubmit = (data: ContactValues) => {
    addContactSubmission(data);
    setSent(true);
    reset();
    pushToast("Message sent", "Our atelier team has received your inquiry.", "accent");
  };

  return (
    <div className="min-h-screen bg-obsidian pt-24 pb-24 lg:pt-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-14 border-b border-hairline pb-8">
          <p className="font-tech-meta text-acid">ATELIER DISPATCH</p>
          <h1 className="mt-2 font-editorial-display text-4xl uppercase text-bone sm:text-6xl lg:text-7xl">
            CONTACT
          </h1>
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-5">
            <p className="font-editorial-serif text-2xl italic text-silver sm:text-3xl">
              Press pulls, private fittings, stockist inquiries, and client care.
            </p>
            <div className="space-y-5 border-t border-hairline pt-6 text-sm">
              <div>
                <p className="font-tech-meta text-[10px] text-acid">Client Care</p>
                <p className="mt-1 text-bone">care@monarchstudio.example</p>
              </div>
              <div>
                <p className="font-tech-meta text-[10px] text-acid">Press &amp; Archive</p>
                <p className="mt-1 text-bone">press@monarchstudio.example</p>
              </div>
              <div>
                <p className="font-tech-meta text-[10px] text-acid">Studio Locations</p>
                <p className="mt-1 text-silver/85">Berlin · Torstraße 112 (By Appointment)</p>
                <p className="text-silver/85">Tokyo · Minami-Aoyama 5-chome</p>
                <p className="text-silver/85">New York · Mercer Street Loft</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="border border-hairline bg-void p-6 sm:p-10">
              {sent ? (
                <div className="py-12 text-center">
                  <CheckCircle2 className="mx-auto mb-4 h-8 w-8 text-acid" />
                  <h2 className="font-display text-3xl uppercase text-bone">Inquiry Logged</h2>
                  <p className="mt-2 text-sm text-mist">
                    Thank you. Your message is stored in the studio inbox (accessible via /admin).
                  </p>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="mt-6 border border-hairline px-6 py-3 font-tech-meta text-bone hover:border-acid hover:text-acid"
                  >
                    Send Another
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Name</label>
                      <input
                        {...register("name")}
                        className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                      />
                      {errors.name && <p className="mt-1 text-xs text-red-400">{errors.name.message}</p>}
                    </div>
                    <div>
                      <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Email</label>
                      <input
                        {...register("email")}
                        type="email"
                        className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                      />
                      {errors.email && <p className="mt-1 text-xs text-red-400">{errors.email.message}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Subject</label>
                    <input
                      {...register("subject")}
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                    {errors.subject && <p className="mt-1 text-xs text-red-400">{errors.subject.message}</p>}
                  </div>
                  <div>
                    <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Message</label>
                    <textarea
                      {...register("message")}
                      rows={5}
                      className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
                    />
                    {errors.message && <p className="mt-1 text-xs text-red-400">{errors.message.message}</p>}
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 bg-acid px-8 py-4 font-tech-meta font-semibold text-obsidian hover:bg-bone"
                  >
                    Transmit Message <ArrowRight className="h-4 w-4" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
