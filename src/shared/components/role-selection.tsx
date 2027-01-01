"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { RoleSelectionItems } from "@/src/constants/constants";
import { TitleText } from "../layout/header";
import { useRoleStore } from "@/src/features/auth/state/store/role.store";
import { hero3, personalize_asset } from "@/src/assets";

export default function SelectRole() {
  const router = useRouter();
  const selectRole = useRoleStore((state) => state.setRole);

  const handleSelectRole = (selectedRole: string) => {
    if (selectedRole === "Artist") {
      selectRole("ARTIST");
    } else if (selectedRole === "Buyer") {
      selectRole("BUYER");
    }

    router.push("/signup");
  };

  return (
    <div className="relative z-50 grid min-h-screen grid-cols-1 md:grid-cols-2">
      <div className="px-page-gutter py-section-compact flex flex-col bg-transparent">
        <div className="mb-10 flex items-center justify-between">
          <Image
            src="/Know-Logo.png"
            alt="Logo"
            width={60}
            height={60}
            quality={100}
          />
          <p className="font-display text-body-sm text-text-secondary font-medium">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-action-strong hover:text-action-hover font-semibold transition-colors hover:underline"
            >
              Log In
            </Link>
          </p>
        </div>

        <div className="mb-8 flex max-w-prose flex-col gap-2">
          <TitleText textStyles={`w-full`}>
            <h1 className="heading-2">Select a Role</h1>
          </TitleText>
          <p className="body-copy-muted font-body motion-preset-expand motion-duration-700 max-w-prose">
            To get started, please select your primary role. You can switch
            between roles at any time in your profile.
          </p>
        </div>

        <div className="flex w-full flex-col space-y-4">
          {RoleSelectionItems.map((item) => (
            <div
              key={item.id}
              className={`flex w-full flex-col ${item.name === "Artist" ? "animated-purple-glow motion-preset-expand motion-duration-700" : "animated-yellow-glow motion-preset-expand motion-duration-700 motion-delay-700"}`}
            >
              <button
                onClick={() => handleSelectRole(item.name)}
                className="rounded-card flex w-full flex-row items-center gap-2 bg-transparent p-2 shadow-md transition-transform hover:scale-105 active:scale-95"
              >
                <div
                  className={`flex w-fit rounded-full p-2 ${item.name === "Artist" ? "bg-purple-600" : "bg-yellow-500"}`}
                >
                  {item.icon}
                </div>
                <div className="flex flex-col text-start">
                  <h3 className="font-display text-body-lg text-text-primary font-medium">
                    {item.name}
                  </h3>
                  <p className="font-body text-body-sm text-text-secondary font-light">
                    {item.content}
                  </p>
                </div>
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="motion-preset-blur-right-lg motion-duration-700 relative hidden md:block">
        <Image
          src={personalize_asset}
          alt="role_selection_image"
          quality={100}
          fill
          className="h-full w-full object-cover"
        />
      </div>
    </div>
  );
}
