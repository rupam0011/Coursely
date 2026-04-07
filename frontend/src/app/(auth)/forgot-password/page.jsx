"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Mail, Lock, KeyRound, ArrowLeft } from 'lucide-react';
import api from '../../../lib/axios';
import { ENDPOINTS } from '../../../lib/endpoints';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [userEmail, setUserEmail] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm();

  // 1. Mutation to Request OTP
  const forgotPasswordMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post(ENDPOINTS.auth.forgotPassword, data);
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast.success('Reset code sent to your email!');
      setUserEmail(variables.email);
      setStep(2); // Move to reset password form
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to send reset code');
    }
  });

  // 2. Mutation to Reset Password
  const resetPasswordMutation = useMutation({
    mutationFn: async (data) => {
      const payload = { 
        email: userEmail, 
        otp: data.otp, 
        newPassword: data.newPassword 
      };
      const response = await api.post(ENDPOINTS.auth.resetPassword, payload);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Password reset successfully! You can now log in.');
      router.push('/login');
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to reset password');
    }
  });

  const onForgotSubmit = (data) => forgotPasswordMutation.mutate(data);
  const onResetSubmit = (data) => resetPasswordMutation.mutate(data);

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-[#F8F9FE] px-4 py-12 font-sans selection:bg-[#7F56D9] selection:text-white">
      <div className="w-full max-w-[500px] bg-white rounded-[32px] shadow-xl border border-gray-100 p-10 relative overflow-hidden">
        
        {/* Decorative Background blob */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-[#F4EBFF] rounded-full blur-3xl opacity-60 pointer-events-none"></div>

        {/* STEP 1: REQUEST OTP */}
        {step === 1 && (
          <div className="animate-in fade-in duration-500 relative z-10">
            <Link href="/login" className="inline-flex items-center text-sm font-bold text-gray-400 hover:text-[#7F56D9] mb-6 transition-colors">
              <ArrowLeft className="w-4 h-4 mr-1" /> Back to Login
            </Link>
            
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-[#101828] mb-2">Forgot Password?</h2>
              <p className="text-gray-500 font-medium">No worries! Enter your email and we will send you a reset code.</p>
            </div>
            
            <form onSubmit={handleSubmit(onForgotSubmit)} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="email" 
                    {...register('email', { required: 'Email is required' })}
                    className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] focus:bg-white transition-colors"
                    placeholder="student@example.com"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs font-bold">{errors.email.message}</p>}
              </div>

              <button 
                type="submit" 
                disabled={forgotPasswordMutation.isPending}
                className="w-full bg-[#101828] text-white font-bold py-4 rounded-xl hover:bg-[#7F56D9] hover:shadow-lg hover:shadow-[#7F56D9]/30 transition-all disabled:bg-gray-300 disabled:shadow-none mt-4"
              >
                {forgotPasswordMutation.isPending ? 'Sending Code...' : 'Send Reset Code'}
              </button>
            </form>
          </div>
        )}

        {/* STEP 2: ENTER OTP & NEW PASSWORD */}
        {step === 2 && (
          <div className="animate-in slide-in-from-right duration-500 relative z-10">
            <div className="w-16 h-16 bg-[#F4EBFF] rounded-full flex items-center justify-center mx-auto mb-6">
              <KeyRound className="w-8 h-8 text-[#7F56D9]" />
            </div>
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-[#101828] mb-2">Create New Password</h2>
              <p className="text-gray-500 font-medium">Enter the 6-digit code sent to <b>{userEmail}</b> and your new password.</p>
            </div>
            
            <form onSubmit={handleSubmit(onResetSubmit)} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700">6-Digit Reset Code</label>
                <input 
                  type="text" 
                  {...register('otp', { 
                    required: 'Reset code is required',
                    minLength: { value: 6, message: 'Code must be 6 digits' },
                    maxLength: { value: 6, message: 'Code must be 6 digits' }
                  })}
                  className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] focus:bg-white text-center tracking-[1em] text-xl font-black text-[#101828] transition-colors"
                  placeholder="000000"
                />
                {errors.otp && <p className="text-red-500 text-xs font-bold text-center mt-1">{errors.otp.message}</p>}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700">New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="password" 
                    {...register('newPassword', { 
                      required: 'New password is required',
                      minLength: { value: 6, message: 'Password must be at least 6 characters' }
                    })}
                    className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] focus:bg-white transition-colors"
                    placeholder="••••••••"
                  />
                </div>
                {errors.newPassword && <p className="text-red-500 text-xs font-bold">{errors.newPassword.message}</p>}
              </div>

              <button 
                type="submit" 
                disabled={resetPasswordMutation.isPending}
                className="w-full bg-[#101828] text-white font-bold py-4 rounded-xl hover:bg-[#7F56D9] hover:shadow-lg transition-all disabled:bg-gray-300 disabled:shadow-none mt-4"
              >
                {resetPasswordMutation.isPending ? 'Resetting...' : 'Reset Password'}
              </button>

              <button 
                type="button"
                onClick={() => setStep(1)}
                className="w-full py-4 font-bold text-gray-500 hover:text-[#101828] transition-colors text-sm"
              >
                Didn&apos;t get the code? Try again
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}