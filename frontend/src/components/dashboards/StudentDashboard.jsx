"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  LayoutDashboard,
  BookOpen,
  PlayCircle,
  Compass,
  Award,
  Clock,
  BookText
} from "lucide-react";
import Link from "next/link";
import api from "../../lib/axios";
import { ENDPOINTS } from "../../lib/endpoints";
import Image from "next/image";

export default function StudentDashboard() {
  const [activeView, setActiveView] = useState("home"); // home, courses

  const { data: dashboardData, isLoading, isError, error } = useQuery({
    queryKey: ["studentDashboard"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.dashboard.student);
      return response.data;
    },
  });

  const enrolledCourses = dashboardData?.data?.enrolledCourses || [];
  
  // --- DYNAMIC STATS ---
  const totalEnrolled = enrolledCourses.length;
  const completedCourses = dashboardData?.data?.completedCourses || 0; 
  const totalHoursLearned = dashboardData?.data?.totalHoursLearned || 0;

  // --- NEW: HELPER TO FORMAT HOURS ---
  const formatWatchTime = (hoursDecimal) => {
    if (!hoursDecimal || hoursDecimal === 0) return "0 mins";
    
    if (hoursDecimal < 1) {
      // If it's less than 1 hour, convert to minutes
      const mins = Math.round(hoursDecimal * 60);
      if (mins === 0) {
        // If it's even less than a minute, show seconds
        const secs = Math.round((hoursDecimal * 60 * 60));
        return `${secs} secs`;
      }
      return `${mins} mins`;
    }
    
    // If it's 1 hour or more, keep it as hours
    return `${hoursDecimal} Hrs`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FE]">
        <div className="animate-pulse text-[#7F56D9] font-bold text-xl tracking-widest uppercase">
          Loading Dashboard...
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-[#F8F9FE]">
        <h2 className="text-2xl font-black text-red-600 mb-2">Oops! Something went wrong.</h2>
        <p className="text-gray-600 font-medium">{error?.response?.data?.message || 'Failed to load dashboard'}</p>
        <Link href="/login" className="mt-4 text-[#7F56D9] font-bold hover:underline">
          Try logging in again
        </Link>
      </div>
    );
  }

  return (
     <div className="  bg-[#F8F9FE] font-sans ">
      <div className="container min-h-screen flex mx-auto">
      
      {/* 1. SIDEBAR (Student Version) */}
      <aside className="w-72 bg-[#7F56D9] m-4 rounded-[32px] flex flex-col p-8 text-white shadow-2xl flex-shrink-0">
        <div className="mb-12 flex items-center gap-3">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
            <BookText className="w-6 h-6 text-[#7F56D9]" />
          </div>
          <span className="text-2xl font-black tracking-tight">Coursely</span>
        </div>

        <nav className="flex flex-col gap-3 flex-1">
          <button
            onClick={() => setActiveView("home")}
            className={`flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${activeView === "home" ? "bg-white text-[#7F56D9] shadow-lg" : "hover:bg-white/10"}`}
          >
            <LayoutDashboard className="w-5 h-5" /> Overview
          </button>
          <button
            onClick={() => setActiveView("courses")}
            className={`flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${activeView === "courses" ? "bg-white text-[#7F56D9] shadow-lg" : "hover:bg-white/10"}`}
          >
            <BookOpen className="w-5 h-5" /> My Learning
          </button>
        </nav>

        <Link
          href="/courses"
          className="bg-[#101828] text-white p-5 rounded-2xl font-bold flex items-center justify-center gap-2 mt-auto hover:scale-105 transition-transform shadow-xl"
        >
          <Compass className="w-5 h-5" /> Explore Courses
        </Link>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <main className="flex-1 p-10 overflow-y-auto">
        
        {/* VIEW: HOME OVERVIEW */}
        {activeView === "home" && (
          <div className="animate-in fade-in duration-500">
            <header className="mb-10">
              <p className="text-[#7F56D9] font-bold uppercase tracking-widest text-xs mb-1">
                Welcome Back
              </p>
              <h1 className="text-4xl font-black text-[#101828]">Student Dashboard</h1>
            </header>

            {/* REAL-TIME STATS CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                <div className="w-16 h-16 bg-[#F4EBFF] rounded-2xl flex items-center justify-center text-[#7F56D9]">
                  <BookOpen className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Enrolled</p>
                  <h5 className="text-3xl font-black text-[#101828]">{totalEnrolled}</h5>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                <div className="w-16 h-16 bg-[#E6F4F1] rounded-2xl flex items-center justify-center text-[#039855]">
                  <Award className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Completed</p>
                  <h5 className="text-3xl font-black text-[#101828]">{completedCourses}</h5>
                </div>
              </div>

              <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                <div className="w-16 h-16 bg-[#FEF3F2] rounded-2xl flex items-center justify-center text-[#F04438]">
                  <Clock className="w-8 h-8" />
                </div>
                <div>
                  <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Hours Learned</p>
                  {/* --- UPDATED WITH FORMAT HELPER --- */}
                  <h5 className="text-3xl font-black text-[#101828]">{formatWatchTime(totalHoursLearned)}</h5>
                </div>
              </div>
            </div>

            <h3 className="text-2xl font-bold text-[#101828] mb-8">Jump Back In</h3>
            
            {enrolledCourses.length === 0 ? (
              <div className="bg-white rounded-[32px] p-12 text-center border border-gray-100 shadow-sm">
                <Compass className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-black text-[#101828] mb-2">Ready to start learning?</h3>
                <p className="text-gray-500 font-medium mb-6">You haven&apos;t enrolled in any courses yet.</p>
                <Link 
                  href="/courses" 
                  className="inline-flex items-center px-8 py-4 font-bold rounded-xl text-white bg-[#7F56D9] hover:bg-[#6941C6] transition-colors"
                >
                  Explore Catalog
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {enrolledCourses.slice(0, 3).map((course) => (
                  <div key={course._id} className="group bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all flex flex-col">
                    <div className="relative h-48 w-full bg-gray-200">
                      <Image width={1000} height={1000} 
                        src={course.thumbnail !== 'no-photo.jpg' ? course.thumbnail : 'https://via.placeholder.com/400x250'} 
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-[#181d38]/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                        <PlayCircle className="w-16 h-16 text-white" strokeWidth={1.5} />
                      </div>
                    </div>
                    
                    <div className="p-6 flex flex-col flex-1">
                      <h4 className="font-bold text-xl mb-2 text-[#101828] line-clamp-2">{course.title}</h4>
                      <p className="text-sm text-gray-500 font-medium mb-6">Instructor: {course.instructor?.name || 'Expert'}</p>
                      
                      <Link 
                        href={`/dashboard/learn/${course._id}`} // Updated to learning route
                        className="mt-auto block w-full text-center bg-[#F9F5FF] text-[#7F56D9] font-bold py-3 rounded-xl transition hover:bg-[#7F56D9] hover:text-white"
                      >
                        Continue Course
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW: MY LEARNING (All Enrolled Courses) */}
        {activeView === "courses" && (
          <div className="animate-in slide-in-from-bottom duration-500">
            <div className="flex justify-between items-center mb-10">
              <h1 className="text-4xl font-black text-[#101828]">My Learning</h1>
              <span className="bg-[#F4EBFF] text-[#7F56D9] px-4 py-2 rounded-full font-bold text-sm">
                {totalEnrolled} Enrolled
              </span>
            </div>

            {enrolledCourses.length === 0 ? (
              <div className="bg-white rounded-[32px] p-16 text-center border border-gray-100 shadow-sm">
                <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-black text-[#101828] mb-2">No courses found</h3>
                <p className="text-gray-500 font-medium">Head over to the catalog to find your next skill.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {enrolledCourses.map((course) => (
                  <div key={course._id} className="group bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all flex flex-col">
                    <div className="relative h-48 w-full bg-gray-200">
                      <Image width={1000} height={1000} 
                        src={course.thumbnail !== 'no-photo.jpg' ? course.thumbnail : 'https://via.placeholder.com/400x250'} 
                        alt={course.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    
                    <div className="p-6 flex flex-col flex-1">
                      <h4 className="font-bold text-xl mb-2 text-[#101828] line-clamp-2">{course.title}</h4>
                      <p className="text-sm text-gray-500 font-medium mb-6">Instructor: {course.instructor?.name || 'Expert'}</p>
                      
                      <Link 
                        href={`/dashboard/learn/${course._id}`} // Updated to learning route
                        className="mt-auto block w-full text-center bg-[#F9F5FF] text-[#7F56D9] font-bold py-3 rounded-xl transition hover:bg-[#7F56D9] hover:text-white flex items-center justify-center gap-2"
                      >
                        <PlayCircle className="w-5 h-5" /> Start Learning
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>
      </div>
    </div>
  );
}