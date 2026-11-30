import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";

import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";
import { useAuth } from "../context/AuthContext";
import { consumeFlashMessage } from "../utils/authStorage";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(128),
});

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [serverError, setServerError] = useState("");
  const [flashMessage, setFlashMessage] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    const message = consumeFlashMessage();
    if (message) {
      setFlashMessage(message);
    }
  }, []);

  const onSubmit = async (values) => {
    setServerError("");
    const result = await login(values);
    if (!result.ok) {
      setServerError(result.message);
      return;
    }

    navigate("/listings", { replace: true });
  };

  return (
    <AuthLayout title="Dealer Login">
      {flashMessage ? <p className="mb-4 rounded bg-amber-100 px-3 py-2 text-sm text-amber-800">{flashMessage}</p> : null}
      {serverError ? <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">{serverError}</p> : null}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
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
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      <p className="mt-4 text-sm text-slate-600">
        New dealer?{" "}
        <Link to="/register" className="font-medium text-blue-700 hover:underline">
          Register here
        </Link>
      </p>
    </AuthLayout>
  );
}
