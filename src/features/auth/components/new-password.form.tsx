"use client";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/shared/ui/form";
import { Input } from "@/src/shared/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { ResetPasswordSchema } from "../schema/auth.schema";
import { IResetPassword } from "../types/auth.types";
import { useCreateNewPassword } from "../hooks/use-new-password";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useRouter } from "next/navigation";
import Spinner from "@/src/shared/components/spinner";

const NewPasswordForm = () => {
  const router = useRouter()
  const { mutateAsync: handleCreateNewPassword, isPending } = useCreateNewPassword()

  const form = useForm<IResetPassword>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });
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
  const onSubmit = async(ctx: IResetPassword) => {
    try {
      const result = await handleCreateNewPassword(ctx)

      if (result.status == 200){
        handleToast(true, result.message);
        router.push("/reset-success");
        router.push("/login")
      } 
    } catch (error) {
      handleToast(false, "Failed to change password. Please try again.");
    } 
  };

  return (
    <div className="relative grid min-h-screen grid-cols-1 md:grid-cols-2">
      {/* Left Form Side */}
      <div className="flex flex-col px-page-gutter py-section-compact">
        {/* Logo and Back link */}
        <div className="mb-10 flex items-center justify-between">
          <Image src="/Know-Logo.png" alt="Logo" width={60} height={60} />
          <Link
            href="/login"
            className="text-body-sm font-medium text-action-strong hover:text-action-hover hover:underline"
          >
            Back to Login
          </Link>
        </div>

        {/* Title */}
        <div className="mb-8 max-w-sm">
          <h1 className="heading-3">
            Set new password
          </h1>
          <p className="body-copy-muted mt-1">
            Must be at least 8 characters
          </p>
        </div>

        {/* Form */}
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="max-w-sm space-y-6"
          >
            {/* Password */}
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Enter your password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Confirm Password */}
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Confirm password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="Confirm your password"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                className="app-button-action w-full py-2"
              >
                {isPending ? (
                  <div className="flex w-full items-center justify-center">
                    <Spinner />
                  </div>
                ) : (
                <p>Reset password</p>
                )}
              </button>
            </div>
          </form>
        </Form>
      </div>

      {/* Right Image */}
      <div className="relative hidden md:block">
        <Image
          src="/roleselect.png"
          alt="reset-password-image"
          quality={100}
          fill
          className="object-cover"
        />
      </div>
    </div>
  );
};

export default NewPasswordForm;
