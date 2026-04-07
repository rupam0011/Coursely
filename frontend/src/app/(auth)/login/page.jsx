"use client";

import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import { Mail, Lock } from "lucide-react";
import api from "../../../lib/axios"; // Our global axios instance
import { ENDPOINTS } from "../../../lib/endpoints"; // Our API endpoints

export default function LoginPage() {
  const router = useRouter();

  // Initialize React Hook Form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  // Initialize TanStack Query for the Login API call
  const loginMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post(ENDPOINTS.auth.login, data);
      return response.data;
    },
    onSuccess: (data) => {
      toast.success("Logged in successfully!");

      // Save the token to localStorage
      localStorage.setItem("token", data.token);

      // Force a hard refresh so the Navbar catches the new token, then redirect
      window.location.href = "/dashboard";
    },
    onError: (error) => {
      // Show the error message sent from our backend
      toast.error(error.response?.data?.message || "Invalid credentials");
    },
  });

  const onSubmit = (data) => {
    loginMutation.mutate(data);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-[#F8F9FE] px-4 py-12 font-sans selection:bg-[#7F56D9] selection:text-white">
      <div className="w-full max-w-[500px] bg-white rounded-[32px] shadow-xl border border-gray-100 p-10 relative overflow-hidden">
        {/* Decorative Background blob to match Register page */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#F4EBFF] rounded-full blur-3xl opacity-60 pointer-events-none"></div>

        <div className="animate-in fade-in duration-500 relative z-10">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-black text-[#101828] mb-2">
              Welcome Back
            </h2>
            <p className="text-gray-500 font-medium">
              Log in to continue your learning journey.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Email Field */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  {...register("email", { required: "Email is required" })}
                  className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] focus:bg-white transition-colors"
                  placeholder="student@example.com"
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-xs font-bold">
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-sm font-bold text-gray-700">
                  Password
                </label>
                {/* Optional: Add a "Forgot Password?" link here later */}
                <Link href="/forgot-password">
                  <span className="text-xs font-bold text-[#7F56D9] cursor-pointer hover:underline">
                    Forgot password?
                  </span>
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  {...register("password", {
                    required: "Password is required",
                  })}
                  className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] focus:bg-white transition-colors"
                  placeholder="••••••••"
                />
              </div>
              {errors.password && (
                <p className="text-red-500 text-xs font-bold">
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loginMutation.isPending}
              className="w-full bg-[#101828] text-white font-bold py-4 rounded-xl hover:bg-[#7F56D9] hover:shadow-lg hover:shadow-[#7F56D9]/30 transition-all disabled:bg-gray-300 disabled:shadow-none mt-4"
            >
              {loginMutation.isPending ? "Logging in..." : "Log In"}
            </button>
          </form>

          {/* Registration Redirect Link */}
          <p className="text-center text-sm font-bold text-gray-500 mt-8">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="text-[#7F56D9] hover:underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
