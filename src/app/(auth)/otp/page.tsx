"use client";

import OtpForm from "@/src/features/auth/components/otp-form";
import { PublicGuard } from "@/src/features/auth/guards/OptimizedAuthGuard";
import { TitleText } from "@/src/shared/layout/header";
import Image from "next/image";
import Link from "next/link";

const OtpVerification = () => {
  return (
    <PublicGuard>
      <section className="relative z-50 flex w-full flex-col">
        <div className="flex items-center justify-between">
          <Image
            src="/Know-Logo.png"
            alt="Logo"
            width={60}
            height={60}
            quality={100}
          />
          <p className="font-bricolage text-body-sm font-medium text-text-secondary">
            Didn't receive code?{" "}
            <Link
              href="/signup"
              className="font-semibold text-action-strong transition-colors hover:text-action-hover hover:underline"
            >
              Resend OTP
            </Link>
          </p>
        </div>

        <div className="mt-5 flex w-full flex-col">
          <TitleText textStyles={`w-full`}>
            <h1 className="heading-2">Verify Your Email</h1>
          </TitleText>
          <div className="motion-preset-expand motion-duration-700 mt-10 flex max-w-full flex-col">
            <OtpForm />
          </div>
        </div>

        <div className="body-copy-muted mt-6 text-center">
          <p>We've sent a 6-digit verification code to your email</p>
        </div>
      </section>
    </PublicGuard>
  );
};

export default OtpVerification;
