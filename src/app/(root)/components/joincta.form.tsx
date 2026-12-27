"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { IconSend } from "@tabler/icons-react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/src/shared/ui/form";
import { Input } from "@/src/shared/ui/input";
import {
  EmailSchema,
  IAddToMailList,
} from "@/src/features/mail-list/schemas/email.schema";
import { useAddToMailList } from "@/src/features/mail-list/hooks/use-add-to-mail-list";
import Spinner from "@/src/shared/components/spinner";
import { toast } from "sonner";
import ToastIcon from "@/src/shared/components/toast-icon";
import ToastDescription from "@/src/shared/components/toast-description";
import { useRouter } from "next/navigation";

const JoinCtaForm = () => {
  const router = useRouter();
  const { mutateAsync: addToMailList, isPending } = useAddToMailList();
  const form = useForm<IAddToMailList>({
    resolver: zodResolver(EmailSchema),
    defaultValues: {
      email: "",
    },
  });

  const handleCtaAction = async (ctx: IAddToMailList) => {
    const data = await addToMailList(ctx);

    if (data.status === 200) {
      toast("", {
        icon: <ToastIcon />,
        description: <ToastDescription description={data.message} />,
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "var(--status-success-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-display)",
        },
      });
      router.push("/role");
    } else if (data.status === 302) {
      toast("", {
        icon: <ToastIcon />,
        description: <ToastDescription description={data.message} />,
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "var(--status-warning-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-display)",
        },
      });
      router.push("/role");
    } else {
      toast("", {
        icon: <ToastIcon />,
        description: <ToastDescription description={`An error occurred`} />,
        style: {
          backdropFilter: "-moz-initial",
          opacity: "-moz-initial",
          backgroundColor: "var(--status-warning-surface)",
          fontSize: "var(--font-size-toast)",
          fontFamily: "var(--font-family-body)",
          color: "var(--status-foreground)",
          fontWeight: "var(--weight-display)",
        },
      });
    }
  };
  return (
    <div className="w-full">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleCtaAction)}
          className="flex w-full flex-col gap-2 sm:flex-row sm:items-start"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem className="min-w-0 flex-1">
                <FormControl>
                  <Input
                    type="email"
                    className="font-body min-h-12 w-full rounded-full border border-white/15 bg-white/[0.04] px-4 text-sm text-white shadow-none placeholder:text-white/40 focus-visible:border-white/40 focus-visible:ring-2 focus-visible:ring-white/15 md:text-sm"
                    placeholder="Enter your email"
                    autoComplete="email"
                    {...field}
                  />
                </FormControl>

                <FormMessage className="font-body px-4 text-xs tracking-wide text-red-300" />
              </FormItem>
            )}
          />
          <button
            className="group font-display inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-neutral-950 transition hover:bg-white/85 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#111] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
            type="submit"
            disabled={isPending}
          >
            {isPending ? (
              <Spinner borderColor="border-neutral-900" />
            ) : (
              <>
                Join Know
                <IconSend
                  width={17}
                  height={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </>
            )}
          </button>
        </form>
      </Form>
    </div>
  );
};

export default JoinCtaForm;
