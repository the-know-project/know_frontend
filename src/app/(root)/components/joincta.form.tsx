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
import { NavbarButton } from "@/src/shared/ui/resizable-navbar";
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
    <section className="flex w-full flex-row items-center justify-start">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(handleCtaAction)}
          className="relative flex flex-row items-center gap-2"
        >
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    className="font-body placeholder:font-body flex w-full rounded-control bg-surface-subtle font-light text-body-sm text-text-secondary shadow-sm placeholder:text-body-sm placeholder:text-text-secondary focus-visible:shadow-none focus-visible:ring-0 md:min-w-[400px]"
                    placeholder="Enter your email"
                    {...field}
                  />
                </FormControl>

                <div className="absolute left-3">
                  <FormMessage className="font-bebas tracking-widest" />
                </div>
              </FormItem>
            )}
          />
          <NavbarButton
            colors={["#FF5733", "#33FF57", "#3357FF", "#F1C40F"]}
            className="flex w-fit"
          >
            <button
              className="app-button-action group w-fit py-1.5"
              type="submit"
            >
              {isPending ? (
                <Spinner />
              ) : (
                <div className="flex h-fit w-fit flex-row flex-nowrap items-center gap-1">
                  Get Started
                  <IconSend
                    width={20}
                    height={20}
                    color="white"
                    className="transiton-all duration-200 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </div>
              )}
            </button>
          </NavbarButton>
        </form>
      </Form>
    </section>
  );
};

export default JoinCtaForm;
