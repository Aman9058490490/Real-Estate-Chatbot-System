import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import { useAuth } from "../context/AuthContext";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(120),
  phone: z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register: registerDealer } = useAuth();
  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values) => {
    setServerError("");
    const result = await registerDealer(values);
    if (!result.ok) {
      setServerError(result.message);
      return;
    }

    navigate("/listings", { replace: true });
  };

  return (
    <AuthLayout title="Dealer Register">
      {serverError ? <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p> : null}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FormField label="Name" error={errors.name?.message}>
          <input
            type="text"
            {...register("name")}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </FormField>

        <FormField label="Phone" error={errors.phone?.message}>
          <input
            type="tel"
            inputMode="numeric"
            {...register("phone")}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </FormField>

        <FormField label="Email" error={errors.email?.message}>
          <input
            type="email"
            {...register("email")}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </FormField>

        <FormField label="Password" error={errors.password?.message}>
          <input
            type="password"
            {...register("password")}
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm outline-none ring-blue-500 focus:ring"
          />
        </FormField>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
        >
          {isSubmitting ? "Creating account..." : "Register"}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-blue-700 hover:underline">
          Login here
        </Link>
      </p>
    </AuthLayout>
  );
}
