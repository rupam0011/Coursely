"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { 
  Target, 
  Globe, 
  Award, 
  Users, 
  BookOpen, 
  ArrowRight,
  Sparkles
} from "lucide-react";

export default function AboutPage() {
  const stats = [
    { label: "Active Students", value: "25K+" },
    { label: "Expert Instructors", value: "150+" },
    { label: "Premium Courses", value: "400+" },
    { label: "Average Rating", value: "4.9/5" },
  ];

  const values = [
    {
      icon: Globe,
      title: "Accessible to All",
      description: "We believe education shouldn't be bound by geography or background. Learn from anywhere, at any time, on any device."
    },
    {
      icon: Award,
      title: "World-Class Quality",
      description: "We partner exclusively with industry experts and top-tier educators to ensure every course meets the highest standards."
    },
    {
      icon: Users,
      title: "Community First",
      description: "Learning is better together. We foster a supportive, interactive environment where students and teachers thrive as a team."
    },
    {
      icon: Sparkles,
      title: "Continuous Innovation",
      description: "The world moves fast, and so do we. Our curriculum is constantly updated to keep you ahead of the technological curve."
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans ">
      
      {/* --- HERO SECTION --- */}
      <section className="bg-[#F9F5FF] border-b border-gray-100 overflow-hidden relative">
        {/* Decorative background blob */}
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 rounded-full bg-[#7F56D9] opacity-5 blur-3xl"></div>
        
        <div className="container mx-auto px-4 lg:px-8 py-20 lg:py-32 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h6 className="uppercase font-black text-[#7F56D9] tracking-widest mb-4 flex items-center justify-center gap-2">
              <Target size={18} /> Our Story
            </h6>
            <h1 className="text-4xl md:text-6xl font-black text-[#181d38] mb-6 leading-tight">
              Democratizing education for the modern world.
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-10 leading-relaxed">
              Coursely was founded on a simple principle: everyone deserves access to life-changing knowledge. We are bridging the gap between expert instructors and passionate learners worldwide.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link 
                href="/courses" 
                className="w-full sm:w-auto bg-[#7F56D9] hover:bg-[#6941C6] text-white font-bold py-4 px-8 rounded-xl shadow-lg transition-all text-sm uppercase tracking-widest flex items-center justify-center gap-2"
              >
                Explore Courses <ArrowRight size={18} />
              </Link>
              <Link 
                href="/register" 
                className="w-full sm:w-auto bg-white border-2 border-gray-200 text-gray-700 hover:border-[#7F56D9] hover:text-[#7F56D9] font-bold py-4 px-8 rounded-xl transition-all text-sm uppercase tracking-widest flex items-center justify-center"
              >
                Become an Instructor
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* --- STATS SECTION --- */}
      <section className="container mx-auto px-4 lg:px-8 py-16">
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 md:p-12 -mt-24 relative z-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-gray-100 text-center">
            {stats.map((stat, index) => (
              <div key={index} className="flex flex-col items-center justify-center">
                <span className="text-4xl md:text-5xl font-black text-[#181d38] mb-2">{stat.value}</span>
                <span className="text-sm font-bold text-gray-500 uppercase tracking-widest">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* --- MISSION SECTION --- */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-16 items-center">
            
            {/* Left Image Grid */}
            <div className="w-full lg:w-1/2 grid grid-cols-2 gap-4">
              <Image width={1000} height={1000} 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&auto=format&fit=crop&q=60" 
                alt="Students learning" 
                className="w-full h-64 object-cover rounded-2xl rounded-tl-[64px]"
              />
              <Image width={1000} height={1000} 
                src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&auto=format&fit=crop&q=60" 
                alt="Teacher instructing" 
                className="w-full h-64 object-cover rounded-2xl mt-8"
              />
            </div>

            {/* Right Text Content */}
            <div className="w-full lg:w-1/2">
              <h2 className="text-3xl md:text-5xl font-black text-[#181d38] mb-6">
                We&apos;re building the classroom of tomorrow.
              </h2>
              <p className="text-gray-600 text-lg mb-6 leading-relaxed">
                Traditional education is often rigid, expensive, and outdated. We built Coursely to tear down those walls. Our platform empowers industry professionals to share their real-world experience directly with students who are hungry to learn.
              </p>
              <p className="text-gray-600 text-lg mb-8 leading-relaxed">
                Whether you are looking to pivot your career, pick up a new hobby, or scale your team&apos;s skills, we provide the tools, the community, and the expert guidance to get you there.
              </p>
              
              <ul className="space-y-4">
                {[
                  "Self-paced learning to fit your busy schedule.",
                  "Interactive community forums and direct instructor Q&A.",
                  "Verifiable certificates of completion for your resume."
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 font-bold text-[#181d38]">
                    <div className="w-6 h-6 rounded-full bg-[#F4EBFF] text-[#7F56D9] flex items-center justify-center flex-shrink-0">
                      <BookOpen size={14} />
                    </div>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
            
          </div>
        </div>
      </section>

      {/* --- CORE VALUES SECTION --- */}
      <section className="bg-gray-50 py-20 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-[#181d38] mb-6">Our Core Values</h2>
            <p className="text-gray-600 text-lg">
              These are the principles that guide every decision we make, from the features we build to the instructors we partner with.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <div key={index} className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 hover:shadow-xl transition-shadow duration-300">
                  <div className="w-14 h-14 bg-[#F4EBFF] rounded-2xl flex items-center justify-center mb-6">
                    <Icon className="w-7 h-7 text-[#7F56D9]" />
                  </div>
                  <h3 className="text-xl font-black text-[#181d38] mb-3">{value.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{value.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* --- CALL TO ACTION --- */}
      <section className="py-20 lg:py-32">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="bg-[#181d38] rounded-[48px] overflow-hidden relative">
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-r from-[#7F56D9]/20 to-transparent"></div>
            
            <div className="relative z-10 p-12 md:p-20 text-center max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-black text-white mb-6">
                Ready to transform your future?
              </h2>
              <p className="text-gray-300 text-lg mb-10">
                Join thousands of students and instructors who are already learning, teaching, and growing on Coursely today.
              </p>
              
              <Link 
                href="/register" 
                className="inline-flex items-center gap-2 bg-[#7F56D9] hover:bg-[#6941C6] text-white font-bold py-4 px-10 rounded-xl shadow-lg transition-transform hover:scale-105 text-sm uppercase tracking-widest"
              >
                Create Free Account <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
      
    </div>
  );
}