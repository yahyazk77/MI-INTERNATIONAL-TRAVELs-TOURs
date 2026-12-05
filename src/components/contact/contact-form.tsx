"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormInput, FormSelect, FormTextarea } from "@/components/ui/form-fields";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your full name."),
  email: z.string().trim().email("Please enter a valid email address."),
  phone: z
    .string()
    .trim()
    .regex(/^[+0-9()\s-]{7,20}$/, "Please enter a valid phone number."),
  subject: z.enum(["General enquiry", "Umrah planning", "Group booking", "Feedback"]),
  message: z
    .string()
    .trim()
    .min(10, "Please share a little more detail (at least 10 characters).")
    .max(1200, "Please keep your message under 1,200 characters."),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "General enquiry",
      message: "",
    },
  });

  async function onSubmit() {
    // Intentionally simulated. No data is sent or stored.
    await new Promise((resolve) => setTimeout(resolve, 700));
    setSent(true);
    reset();
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-7 text-center sm:p-9">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-white text-brand shadow-sm">
          <CheckCircle2 className="h-7 w-7" />
        </span>
        <h2 className="mt-5 font-display text-2xl font-semibold text-brand-deep">
          Thank you for reaching out.
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
          This demonstration form does not send messages to a real agency. In a live
          version, your enquiry would be delivered to the team and acknowledged by email.
        </p>
        <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
          Send another demo message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          label="Full name"
          placeholder="Your name"
          autoComplete="name"
          error={errors.name?.message}
          {...register("name")}
        />
        <FormInput
          label="Email address"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormInput
          label="Phone number"
          type="tel"
          placeholder="+92 3XX XXXXXXX"
          autoComplete="tel"
          error={errors.phone?.message}
          hint="Placeholder format — no real number is collected."
          {...register("phone")}
        />
        <FormSelect
          label="Subject"
          error={errors.subject?.message}
          {...register("subject")}
        >
          <option value="General enquiry">General enquiry</option>
          <option value="Umrah planning">Umrah planning</option>
          <option value="Group booking">Group booking</option>
          <option value="Feedback">Feedback</option>
        </FormSelect>
      </div>

      <FormTextarea
        label="Your message"
        placeholder="Tell us about your travel plans, questions, or the support you are looking for…"
        error={errors.message?.message}
        {...register("message")}
      />

      <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[0.68rem] leading-5 text-muted">
          Demo form only — nothing is transmitted or stored.
        </p>
        <Button
          type="submit"
          loading={isSubmitting}
          rightIcon={<Send className="h-4 w-4" />}
        >
          Send enquiry
        </Button>
      </div>
    </form>
  );
}
