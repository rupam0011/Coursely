"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '../../../lib/axios'; 
import { ENDPOINTS } from '../../../lib/endpoints';
import { BookOpen, Presentation, User, Mail, Lock, CheckCircle2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [userEmail, setUserEmail] = useState(''); 
  
  // --- TIMER STATES FOR RESEND OTP ---
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: { role: 'student' }
  });
  // eslint-disable-next-line react-hooks/incompatible-library
  const currentRole = watch('role');

  // --- TIMER LOGIC ---
  useEffect(() => {
    let timer;
    if (step === 2 && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    } else if (countdown === 0) {
      setCanResend(true);
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  // 1. Initial Registration
  const registerMutation = useMutation({
    mutationFn: async (data) => {
      const response = await api.post(ENDPOINTS.auth.register, data);
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast.success('Registration successful! Please check your email.');
      setUserEmail(variables.email); 
      setStep(2);
      setCountdown(60); // Start timer
      setCanResend(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Registration failed');
    }
  });

  // 2. OTP Verification
  const verifyMutation = useMutation({
    mutationFn: async (data) => {
      const payload = { email: userEmail, otp: data.otp };
      const response = await api.post(ENDPOINTS.auth.verifyEmail, payload);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Email verified successfully! You can now log in.');
      router.push('/login'); 
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Invalid OTP');
    }
  });

  // 3. Resend OTP (NEW)
  const resendOtpMutation = useMutation({
    mutationFn: async () => {
      // Make sure to add this to your endpoints.js: resendOtp: '/auth/resend-otp'
      const response = await api.post(ENDPOINTS.auth.resendOtp || '/auth/resend-otp', { email: userEmail });
      return response.data;
    },
    onSuccess: () => {
      toast.success('A new OTP has been sent to your email.');
      setCountdown(60); // Reset timer
      setCanResend(false);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to resend OTP');
    }
  });

  const onRegisterSubmit = (data) => registerMutation.mutate(data);
  const onOtpSubmit = (data) => verifyMutation.mutate(data);

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center bg-[#F8F9FE] px-4 py-12 font-sans selection:bg-[#7F56D9] selection:text-white">
      <div className="w-full max-w-[500px] bg-white rounded-2xl shadow-xl border border-gray-100 p-10 relative overflow-hidden">
        
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#F4EBFF] rounded-full blur-3xl opacity-60 pointer-events-none"></div>

        {/* STEP 1: REGISTRATION FORM */}
        {step === 1 && (
          <div className="animate-in fade-in duration-500 relative z-10">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-black text-[#101828] mb-2">Create an Account</h2>
              <p className="text-gray-500 font-medium">Join Eduzen and start your journey today.</p>
            </div>
            
            <form onSubmit={handleSubmit(onRegisterSubmit)} className="space-y-6">
              {/* Role Selection Cards */}
              <div className="mb-6">
                <label className="block text-sm font-bold text-gray-700 mb-3">I want to...</label>
                <div className="grid grid-cols-2 gap-4">
                  {/* Student Card */}
                  <button
                    type="button"
                    onClick={() => setValue('role', 'student')}
                    className={`relative flex flex-col items-center justify-center p-5 border-2 rounded-2xl transition-all duration-300 overflow-hidden ${
                      currentRole === 'student' ? 'border-[#7F56D9] bg-[#F9F5FF] shadow-sm' : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    {currentRole === 'student' && <CheckCircle2 className="absolute top-3 right-3 w-4 h-4 text-[#7F56D9]" />}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${currentRole === 'student' ? 'bg-[#7F56D9] text-white' : 'bg-gray-100 text-gray-400'}`}>
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <span className={`font-black text-sm ${currentRole === 'student' ? 'text-[#7F56D9]' : 'text-gray-600'}`}>Learn</span>
                    <span className="text-xs text-gray-400 mt-1 font-bold uppercase tracking-widest">Student</span>
                  </button>

                  {/* Teacher Card */}
                  <button
                    type="button"
                    onClick={() => setValue('role', 'teacher')}
                    className={`relative flex flex-col items-center justify-center p-5 border-2 rounded-2xl transition-all duration-300 overflow-hidden ${
                      currentRole === 'teacher' ? 'border-[#7F56D9] bg-[#F9F5FF] shadow-sm' : 'border-gray-200 bg-white hover:border-gray-300'
                    }`}
                  >
                    {currentRole === 'teacher' && <CheckCircle2 className="absolute top-3 right-3 w-4 h-4 text-[#7F56D9]" />}
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-3 ${currentRole === 'teacher' ? 'bg-[#7F56D9] text-white' : 'bg-gray-100 text-gray-400'}`}>
                      <Presentation className="w-6 h-6" />
                    </div>
                    <span className={`font-black text-sm ${currentRole === 'teacher' ? 'text-[#7F56D9]' : 'text-gray-600'}`}>Teach</span>
                    <span className="text-xs text-gray-400 mt-1 font-bold uppercase tracking-widest">Instructor</span>
                  </button>
                </div>
              </div>

              {/* Name */}
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700">Full Name</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="text" 
                    {...register('name', { required: 'Name is required' })}
                    className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] focus:bg-white transition-colors"
                    placeholder="John Doe"
                  />
                </div>
                {errors.name && <p className="text-red-500 text-xs font-bold">{errors.name.message}</p>}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="email" 
                    {...register('email', { required: 'Email is required' })}
                    className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] focus:bg-white transition-colors"
                    placeholder="john@example.com"
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs font-bold">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input 
                    type="password" 
                    {...register('password', { 
                      required: 'Password is required',
                      minLength: { value: 6, message: 'Password must be at least 6 characters' }
                    })}
                    className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] focus:bg-white transition-colors"
                    placeholder="••••••••"
                  />
                </div>
                {errors.password && <p className="text-red-500 text-xs font-bold">{errors.password.message}</p>}
              </div>

              <button 
                type="submit" 
                disabled={registerMutation.isPending}
                className="w-full bg-[#101828] text-white font-bold py-4 rounded-xl hover:bg-[#7F56D9] hover:shadow-lg hover:shadow-[#7F56D9]/30 transition-all disabled:bg-gray-300 disabled:shadow-none mt-4"
              >
                {registerMutation.isPending ? 'Creating Account...' : 'Sign Up'}
              </button>
            </form>

            <p className="text-center text-sm font-bold text-gray-500 mt-8">
              Already have an account? <Link href="/login" className="text-[#7F56D9] hover:underline">Log in</Link>
            </p>
          </div>
        )}

        {/* STEP 2: OTP VERIFICATION FORM */}
        {step === 2 && (
          <div className="animate-in slide-in-from-right duration-500 relative z-10 py-4">
            <div className="w-16 h-16 bg-[#F4EBFF] rounded-full flex items-center justify-center mx-auto mb-6">
              <Mail className="w-8 h-8 text-[#7F56D9]" />
            </div>
            <h2 className="text-2xl font-black text-center text-[#101828] mb-2">Verify Your Email</h2>
            <p className="text-center text-sm text-gray-500 mb-8 font-medium">
              We sent a 6-digit code to <br/><span className="font-bold text-[#101828]">{userEmail}</span>
            </p>
            
            <form onSubmit={handleSubmit(onOtpSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 text-center">Enter Verification Code</label>
                <input 
                  type="text" 
                  {...register('otp', { 
                    required: 'OTP is required',
                    minLength: { value: 6, message: 'OTP must be 6 digits' },
                    maxLength: { value: 6, message: 'OTP must be 6 digits' }
                  })}
                  className="w-full px-4 py-4 bg-gray-50 border border-gray-200 rounded-xl focus:border-[#7F56D9] focus:bg-white outline-none text-center tracking-[1em] text-2xl font-black text-[#101828] transition-colors"
                  placeholder="000000"
                />
                {errors.otp && <p className="text-red-500 text-xs font-bold text-center mt-2">{errors.otp.message}</p>}
              </div>

              <button 
                type="submit" 
                disabled={verifyMutation.isPending}
                className="w-full bg-[#101828] text-white font-bold py-4 rounded-xl hover:bg-[#7F56D9] hover:shadow-lg transition-all disabled:bg-gray-300 mt-2"
              >
                {verifyMutation.isPending ? 'Verifying...' : 'Verify Email'}
              </button>
              
              {/* --- NEW RESEND OTP SECTION --- */}
              <div className="text-center mt-6">
                <p className="text-sm font-bold text-gray-500">
                  Didn&apos;t receive the code?{' '}
                  {canResend ? (
                    <button
                      type="button"
                      onClick={() => resendOtpMutation.mutate()}
                      disabled={resendOtpMutation.isPending}
                      className="text-[#7F56D9] hover:underline"
                    >
                      {resendOtpMutation.isPending ? 'Sending...' : 'Resend OTP'}
                    </button>
                  ) : (
                    <span className="text-gray-400">Resend in {countdown}s</span>
                  )}
                </p>
              </div>

              <button 
                type="button"
                onClick={() => setStep(1)}
                className="w-full py-4 font-bold text-gray-400 hover:text-[#101828] transition-colors text-sm border-t border-gray-100 mt-4"
              >
                Use a different email
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}