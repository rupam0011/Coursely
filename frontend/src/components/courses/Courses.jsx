"use client";

import React from "react";
import { ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import api from "../../lib/axios";
import { ENDPOINTS } from "../../lib/endpoints";
import CourseCard, { CourseCardSkeleton } from "../../ui/coursecard/CourseCard"; // <-- Import the skeleton!

const PopularCourses = () => {
  // 1. Fetch real courses from backend
  const { data: courses, isLoading, isError } = useQuery({
    queryKey: ["popularCourses"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.courses.getAll);
      return response.data.data;
    },
  });

  if (isError) return null;

  return (
    <section className="py-24 bg-gray-50/50">
      <div className="container mx-auto px-6">
        
        {/* --- STATIC HEADER (Always Visible Immediately) --- */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-16 gap-4">
          <div className="text-left space-y-2">
            <h6 className="uppercase font-black text-[#7F56D9] tracking-widest">
              Courses
            </h6>
            <h1 className="text-4xl font-black text-[#181d38]">
              Popular Courses
            </h1>
          </div>
          <Link 
            href="/courses" 
            className="inline-flex items-center gap-2 font-bold text-[#7F56D9] hover:text-[#181d38] transition-colors pb-1 border-b-2 border-transparent hover:border-[#181d38]"
          >
            View All Courses <ArrowRight size={20} />
          </Link>
        </div>

        {/* --- DYNAMIC COURSES GRID (Skeletons vs Data) --- */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Generate 6 skeleton cards so the grid looks full while loading */}
            {[1, 2, 3].map((i) => (
              <CourseCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses?.slice(0, 3).map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        )}
        
      </div>
    </section>
  );
};

export default PopularCourses;