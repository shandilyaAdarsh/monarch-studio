"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Trash2, Plus } from "lucide-react";
import AccountShell from "@/components/account/AccountShell";
import { useMonarchStore } from "@/lib/store";
import { addressSchema, profileSchema } from "@/lib/validators";

type ProfileValues = z.infer<typeof profileSchema>;
type AddressValues = z.infer<typeof addressSchema>;

export default function ProfilePage() {
  const user = useMonarchStore((s) => s.user);
  const updateProfile = useMonarchStore((s) => s.updateProfile);
  const addresses = useMonarchStore((s) => s.addresses);
  const addAddress = useMonarchStore((s) => s.addAddress);
  const removeAddress = useMonarchStore((s) => s.removeAddress);
  const pushToast = useMonarchStore((s) => s.pushToast);
  const [showAddrForm, setShowAddrForm] = useState(false);

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { full_name: user?.full_name || "", phone: user?.phone || "" },
  });

  const addrForm = useForm<AddressValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: { label: "Studio", country: "United States" },
  });

  return (
    <AccountShell>
      <div className="space-y-8">
        <form
          onSubmit={profileForm.handleSubmit((data) => {
            updateProfile(data);
            pushToast("Profile updated", "Your changes have been saved.", "accent");
          })}
          className="border border-hairline bg-void p-6 sm:p-8"
        >
          <p className="mb-6 font-tech-meta text-acid">Profile Information</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Full Name</label>
              <input
                {...profileForm.register("full_name")}
                className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-tech-meta text-[10px] text-mist">Phone</label>
              <input
                {...profileForm.register("phone")}
                placeholder="+1 555 0100"
                className="w-full border border-hairline bg-obsidian px-4 py-3 text-sm text-bone focus:border-acid focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            className="mt-6 bg-acid px-6 py-3 font-tech-meta font-semibold text-obsidian hover:bg-bone"
          >
            Save Changes
          </button>
        </form>

        <div className="border border-hairline bg-void p-6 sm:p-8">
          <div className="mb-6 flex items-center justify-between">
            <p className="font-tech-meta text-acid">Saved Addresses ({addresses.length})</p>
            <button
              type="button"
              onClick={() => setShowAddrForm((v) => !v)}
              className="inline-flex items-center gap-1.5 border border-hairline px-3 py-2 font-tech-meta text-[10px] text-bone hover:border-acid hover:text-acid"
            >
              <Plus className="h-3.5 w-3.5" /> Add Address
            </button>
          </div>

          {showAddrForm && (
            <form
              onSubmit={addrForm.handleSubmit((data) => {
                addAddress({ ...data, is_default: addresses.length === 0 });
                addrForm.reset();
                setShowAddrForm(false);
                pushToast("Address added", data.label, "accent");
              })}
              className="mb-6 grid grid-cols-1 gap-3 border border-hairline bg-obsidian p-5 sm:grid-cols-2"
            >
              <input {...addrForm.register("label")} placeholder="Label (e.g. Home)" className="border border-hairline bg-void px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
              <input {...addrForm.register("full_name")} placeholder="Recipient name" className="border border-hairline bg-void px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
              <input {...addrForm.register("line1")} placeholder="Street address" className="border border-hairline bg-void px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none sm:col-span-2" />
              <input {...addrForm.register("city")} placeholder="City" className="border border-hairline bg-void px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
              <input {...addrForm.register("postal_code")} placeholder="Postal Code" className="border border-hairline bg-void px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none" />
              <input {...addrForm.register("country")} placeholder="Country" className="border border-hairline bg-void px-3 py-2.5 text-sm text-bone focus:border-acid focus:outline-none sm:col-span-2" />
              <button type="submit" className="bg-acid px-5 py-2.5 font-tech-meta font-semibold text-obsidian hover:bg-bone sm:col-span-2">
                Save Address
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {addresses.map((addr) => (
              <div key={addr.id} className="flex flex-col justify-between border border-hairline bg-obsidian p-5">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-tech-meta text-[10px] text-acid">{addr.label}</span>
                    <button
                      type="button"
                      onClick={() => removeAddress(addr.id)}
                      aria-label="Remove address"
                      className="text-mist hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="mt-2 text-sm text-bone">{addr.full_name}</p>
                  <p className="mt-1 text-xs text-silver/80">{addr.line1}</p>
                  <p className="text-xs text-silver/80">
                    {addr.city}, {addr.postal_code} · {addr.country}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AccountShell>
  );
}
