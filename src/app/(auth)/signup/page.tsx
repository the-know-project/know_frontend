import SignupForm from "@/src/features/auth/components/signup.form";
import { GuestOnlyGuard } from "@/src/features/auth/guards/OptimizedAuthGuard";
import { TitleText } from "@/src/shared/layout/header";
import Image from "next/image";
import Link from "next/link";

const SignUp = () => {
  return (
    <GuestOnlyGuard>
      <section className="relative z-50 flex w-full flex-col">
        <div className="flex items-center justify-between">
          <Image
            src="/Know-Logo.png"
            alt="Logo"
            width={60}
            height={60}
            quality={100}
          />
          <p className="font-bebas text-body-sm text-text-secondary font-medium tracking-wider">
            Already have an account?{" "}
            <Link
              href="/login"
              className="text-action-strong hover:text-action-hover font-semibold transition-colors hover:underline"
            >
              Log In
            </Link>
          </p>
        </div>

        <div className="mt-5 flex w-full flex-col">
          <TitleText textStyles={`w-full`}>
            <h1 className="heading-2">Sign Up</h1>
          </TitleText>
          <div className="motion-preset-expand motion-duration-700 mt-10 flex max-w-full flex-col">
            <SignupForm />
          </div>
        </div>
      </section>
    </GuestOnlyGuard>
  );
};

export default SignUp;
