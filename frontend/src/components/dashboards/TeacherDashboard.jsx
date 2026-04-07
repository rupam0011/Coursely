"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  BookOpen,
  Plus,
  Clock,
  Users,
  PlayCircle,
  Edit3,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { ENDPOINTS } from "../../lib/endpoints";
import Image from "next/image";

export default function TeacherDashboard() {
  const queryClient = useQueryClient();
  const [activeView, setActiveView] = useState("home"); // home, all, published

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ["teacherDashboard"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.dashboard.teacher);
      return response.data;
    },
  });

  const deleteCourseMutation = useMutation({
    mutationFn: async (courseId) => {
      return await api.delete(ENDPOINTS.courses.delete(courseId));
    },
    onSuccess: () => {
      toast.success("Course deleted successfully");
      queryClient.invalidateQueries(["teacherDashboard"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete course");
    },
  });

  const handleDelete = (courseId, title) => {
    if (
      window.confirm(`Are you absolutely sure you want to delete "${title}"?`)
    ) {
      deleteCourseMutation.mutate(courseId);
    }
  };

  const myCourses = dashboardData?.data?.myCourses || [];
  // REAL-TIME STATS FROM BACKEND
  const totalStudents = dashboardData?.data?.totalStudents || 0;
  const totalRevenue = dashboardData?.data?.totalRevenue || 0;

  // Filter logic for sidebar tabs
  const publishedCourses = myCourses.filter((c) => c.isPublished);

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FE]">
        <div className="animate-pulse text-[#7F56D9] font-bold text-xl">
          Syncing Data...
        </div>
      </div>
    );

  return (
    <div className="  bg-[#F8F9FE] font-sans ">
      <div className="container min-h-screen flex mx-auto">
        {/* 1. UPDATED SIDEBAR */}
        <aside className="w-72 bg-[#7F56D9] m-4 rounded-[32px] flex flex-col p-8 text-white shadow-2xl">
          <div className="mb-12 flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center">
              <PlayCircle className="w-6 h-6 text-[#7F56D9]" />
            </div>
            <span className="text-2xl font-black tracking-tight">Coursely</span>
          </div>

          <nav className="flex flex-col gap-3 flex-1">
            <button
              onClick={() => setActiveView("home")}
              className={`flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${activeView === "home" ? "bg-white text-[#7F56D9] shadow-lg" : "hover:bg-white/10"}`}
            >
              <LayoutDashboard className="w-5 h-5" /> Home
            </button>
            <button
              onClick={() => setActiveView("all")}
              className={`flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${activeView === "all" ? "bg-white text-[#7F56D9] shadow-lg" : "hover:bg-white/10"}`}
            >
              <BookOpen className="w-5 h-5" /> My Courses
            </button>
            {/* NEW PUBLISHED FIELD */}
            <button
              onClick={() => setActiveView("published")}
              className={`flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${activeView === "published" ? "bg-white text-[#7F56D9] shadow-lg" : "hover:bg-white/10"}`}
            >
              <CheckCircle2 className="w-5 h-5" /> Live Content
            </button>
          </nav>

          <Link
            href="/courses/create"
            className="bg-[#101828] text-white p-5 rounded-2xl font-bold flex items-center justify-center gap-2 mt-auto hover:scale-105 transition-transform shadow-xl"
          >
            <Plus className="w-5 h-5" /> New Course
          </Link>
        </aside>

        {/* 2. MAIN CONTENT AREA */}
        <main className="flex-1 p-10 overflow-y-auto">
          {/* VIEW: HOME (Dashboard) */}
          {activeView === "home" && (
            <div className="animate-in fade-in duration-500">
              <header className="mb-10">
                <p className="text-[#7F56D9] font-bold uppercase tracking-widest text-xs mb-1">
                  Teacher Overview
                </p>
                <h1 className="text-4xl font-black text-[#101828]">
                  Dashboard
                </h1>
              </header>

              <section className="mb-12">
                <h3 className="text-2xl font-bold text-[#101828] mb-8">
                  Recent Courses
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {myCourses.slice(0, 3).map((course) => (
                    <div
                      key={course._id}
                      className="group bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all"
                    >
                      <div className="relative h-48 w-full bg-gray-200">
                        <Image width={1000} height={1000}
                          src={
                            course.thumbnail !== "no-photo.jpg"
                              ? course.thumbnail
                              : "https://via.placeholder.com/400x250"
                          }
                          alt="Course Thumbnail"
                          className="w-full h-full object-cover"
                        />
                        {/* DYNAMIC STATUS LABEL */}
                        <div
                          className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-black uppercase flex items-center gap-1 shadow-sm ${course.isPublished ? "bg-green-500 text-white" : "bg-orange-500 text-white"}`}
                        >
                          {course.isPublished ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <AlertCircle className="w-3 h-3" />
                          )}
                          {course.isPublished ? "Published" : "Draft"}
                        </div>
                      </div>
                      <div className="p-6">
                        <h4 className="font-bold text-xl mb-3 text-[#101828] line-clamp-1">
                          {course.title}
                        </h4>
                        <div className="flex items-center justify-between text-gray-400 font-bold text-xs mb-6">
                          {/* REAL-TIME LESSON COUNT */}
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />{" "}
                            {course.lessons?.length || 0} Lessons
                          </span>
                          <span className="text-[#039855]">
                            ₹{course.price}
                          </span>
                        </div>
                        <Link
                          href={`/dashboard/teacher/courses/${course._id}/edit`}
                          className="block w-full text-center bg-[#F9F5FF] text-[#7F56D9] py-3 rounded-xl font-bold hover:bg-[#7F56D9] hover:text-white transition-all"
                        >
                          Manage
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* REAL-TIME STATS CARDS */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1: Total Courses */}
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#F4EBFF] rounded-2xl flex items-center justify-center text-[#7F56D9]">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                      Total Courses
                    </p>
                    <h5 className="text-3xl font-black text-[#101828]">
                      {myCourses.length}
                    </h5>
                  </div>
                </div>

                {/* Card 2: Total Students (Enrollments) */}
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#E6F4F1] rounded-2xl flex items-center justify-center text-[#039855]">
                    <Users className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                      Students
                    </p>
                    <h5 className="text-3xl font-black text-[#101828]">
                      {totalStudents}
                    </h5>
                  </div>
                </div>

                {/* Card 3: Total Revenue */}
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#FEF3F2] rounded-2xl flex items-center justify-center text-[#F04438]">
                    <span className="text-2xl font-bold">₹</span>
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                      Revenue
                    </p>
                    <h5 className="text-3xl font-black text-[#101828]">
                      {totalRevenue.toLocaleString()}
                    </h5>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: ALL COURSES & LIVE COURSES */}
          {(activeView === "all" || activeView === "published") && (
            <div className="animate-in slide-in-from-bottom duration-500">
              <div className="flex justify-between items-center mb-10">
                <h1 className="text-4xl font-black text-[#101828]">
                  {activeView === "all" ? "All Content" : "Live Courses"}
                </h1>
                <span className="bg-[#F4EBFF] text-[#7F56D9] px-4 py-2 rounded-full font-bold text-sm">
                  {(activeView === "all" ? myCourses : publishedCourses).length}{" "}
                  Courses
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {(activeView === "all" ? myCourses : publishedCourses).map(
                  (course) => (
                    <div
                      key={course._id}
                      className="bg-white p-4 rounded-3xl border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-6">
                        <Image width={1000} height={1000}
                          src={
                            course.thumbnail !== "no-photo.jpg"
                              ? course.thumbnail
                              : "https://via.placeholder.com/150"
                          }
                          alt="Course Thumbnail"
                          className="w-24 h-16 rounded-xl object-cover"
                        />
                        <div>
                          <h4 className="font-bold text-lg text-[#101828]">
                            {course.title}
                          </h4>
                          <div className="flex items-center gap-3">
                            <p className="text-gray-400 text-sm font-medium">
                              {course.specialization}
                            </p>
                            <span
                              className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${course.isPublished ? "bg-green-100 text-green-700" : "bg-orange-100 text-orange-700"}`}
                            >
                              {course.isPublished ? "Published" : "Draft"}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 pr-4">
                        <Link
                          href={`/dashboard/teacher/courses/${course._id}/edit`}
                          className="p-3 bg-gray-50 rounded-xl text-gray-600 hover:bg-[#7F56D9] hover:text-white transition-all"
                        >
                          <Edit3 className="w-5 h-5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(course._id, course.title)}
                          className="p-3 bg-gray-50 rounded-xl text-red-500 hover:bg-red-500 hover:text-white transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
