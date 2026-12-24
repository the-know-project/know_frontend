import Image from "next/image";
import Link from "next/link";
import { CircleAlert } from "lucide-react";

const ResetFailedPage = () => {
  return (
    <div className="relative grid min-h-screen grid-cols-1 md:grid-cols-2">
      {/* Left Panel */}
      <div className="flex flex-col px-page-gutter py-section-compact">
        {/* Header: Logo + Back link */}
        <div className="mb-10 flex items-center justify-between">
          <Image src="/Know-Logo.png" alt="Logo" width={60} height={60} />
          <Link
            href="/login"
            className="text-body-sm font-medium text-action-strong hover:text-action-hover hover:underline"
          >
            Back to Login
          </Link>
        </div>

        {/* Content */}
        <div className="mx-auto mt-20 flex max-w-sm flex-col items-center justify-center text-center">
          <CircleAlert className="mb-6 h-16 w-16 text-status-danger" />
          <h1 className="heading-3">Oops!</h1>
          <p className="body-copy-muted mt-2">
            Something went wrong while resetting your password. Try again in a
            few moments or reach out to us if you need help.
          </p>
        </div>
      </div>

      {/* Right Image Panel */}
      <div className="relative hidden md:block">
        <Image
          src="/roleselect.png" // Replace with your actual path
          alt="success"
          fill
          className="object-cover"
        />
      </div>
    </div>
  );
};

export default ResetFailedPage;
