"use client";

import { IconSend } from "@tabler/icons-react";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useForm } from "react-hook-form";
import { useValidateOtp } from "../hooks/use-validate-otp";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { IOtpForm } from "../types/auth.types";
import { useRouter } from "next/navigation";
import { useForgotPassword } from "../hooks/use-forgot-password";
import Spinner from "@/src/shared/components/spinner";

const VerifyCode = () => {
  const router = useRouter()
  const { mutateAsync: handleValidateOtp, isPending } = useValidateOtp()
  const { mutateAsync: handleForgotPassword } = useForgotPassword()
  const { register, handleSubmit, setValue } = useForm();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleToast = (success: boolean, message: string) => {
    toast("", {
      icon: <ToastIcon />,
      description: <ToastDescription description={message} />,
      style: {
        backdropFilter: "-moz-initial",
        opacity: "-moz-initial",
        backgroundColor: success
          ? "var(--status-success-surface)"
          : "var(--status-danger-surface)",
        fontSize: "var(--font-size-toast)",
        fontFamily: "var(--font-family-body)",
        color: "var(--status-foreground)",
        fontWeight: "var(--weight-display)",
      },
    });
  };

  const onSubmit = async (data: any) => {
    const code: IOtpForm = { otp: Object.values(data).join("") };
    try {
      const result = await handleValidateOtp(code)

      if (result.status == 200){
        handleToast(true, result.message);
        router.push("/new-password");
      } 
    } catch (error) {
      handleToast(false, "Invalid OTP. Please try again.");
    } 
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const value = e.target.value;
    if (!/^[0-9]?$/.test(value)) return; // only digits

    setValue(`${index}`, value);

    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number,
  ) => {
    if (e.key === "Backspace" && !e.currentTarget.value && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const resendOtp = async () => {
    const email = sessionStorage.getItem("email")
    
    if (!email) {
      handleToast(false, "Couldn't fetch email.");
    } else {
      try {
        const res = await handleForgotPassword({ email })
        handleToast(true, res.message)        
      } catch (error) {
        handleToast(false, "Could not resend otp.");
      }
    }     
  }
  return (
    <div className="relative grid min-h-screen grid-cols-1 md:grid-cols-2">
      {/* Left Form Section */}
      <div className="flex flex-col px-page-gutter py-section-compact">
        {/* Logo and back link */}
        <div className="mb-10 flex items-center justify-between">
          <Image src="/Know-Logo.png" alt="Logo" width={60} height={60} />
          <Link
            href="/login"
            className="text-body-sm font-medium text-action-strong hover:text-action-hover hover:underline"
          >
            Back to Login
          </Link>
        </div>

        {/* Title & description */}
        <div className="mb-8 flex flex-col gap-2">
          <h1 className="heading-2">Password Reset</h1>
          <p className="body-copy-muted">
            We sent a code to your email
          </p>
        </div>

        {/* OTP Inputs */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <div className="flex max-w-xs justify-between gap-2">
            {[...Array(6)].map((_, i) => (
              <input
                key={i}
                type="text"
                maxLength={1}
                className="h-12 w-12 rounded-control border border-border-subtle bg-surface-raised text-center text-lg text-text-primary transition-all duration-150 focus-visible:outline-2 focus-visible:outline-action"
                {...register(`${i}`)}
                ref={(el: any) => (inputRefs.current[i] = el)}
                onChange={(e) => handleInputChange(e, i)}
                onKeyDown={(e) => handleKeyDown(e, i)}
              />
            ))}
          </div>

          <p className="text-center text-caption text-text-muted" onClick={resendOtp}>
            Didn't get the mail?{" "}
            <button type="button" className="text-action-strong hover:text-action-hover hover:underline">
              Click to resend
            </button>
          </p>

          <div>
            <button
              type="submit"
              className="app-button-action mt-6 w-full py-2"
            >
              {isPending ? (
                <div className="flex w-full items-center justify-center">
                  <Spinner />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <p>Continue</p>
                  <IconSend width={20} height={20} color="white" />                  
                </div>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Right Image */}
      <div className="relative hidden md:block">
        <Image
          src="/roleselect.png" // Replace with actual image path
          alt="Background Art"
          fill
          className="object-cover"
        />
      </div>
    </div>
  );
};

export default VerifyCode;
