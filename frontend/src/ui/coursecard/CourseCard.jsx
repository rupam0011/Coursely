import React from "react";
import Link from "next/link";
import { Star, PlayCircle, BarChart, ExternalLink, User } from "lucide-react";
import Image from "next/image";

export default function CourseCard({ course }) {
  return (
    <div className="bg-white rounded-xl shadow-sm hover:shadow-xl transition-shadow duration-300 border border-gray-100 overflow-hidden flex flex-col h-full relative group">
      
      {/* --- Image & Floating Price Badge --- */}
      <div className="relative">
        <div className="h-56 w-full overflow-hidden bg-gray-200">
          {course.thumbnail && course.thumbnail !== "no-photo.jpg" ? (
            <Image width={1000} height={1000} 
              src={course.thumbnail} 
              alt={course.title} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#7F56D9] to-[#6941C6] flex items-center justify-center">
              <PlayCircle className="text-white w-16 h-16 opacity-40" />
            </div>
          )}
        </div>
        
        {/* Floating Price Badge (overlapping the image and content) */}
        <div className="absolute -bottom-6 right-6 w-16 h-16 bg-[#7F56D9] text-white rounded-full border-4 border-white flex items-center justify-center font-black text-lg shadow-sm z-10">
          ₹{course.price || 0}
        </div>
      </div>

      {/* --- Card Content --- */}
      <div className="p-6 pt-8 flex flex-col flex-1">
        
        {/* Category & Reviews Row */}
        <div className="flex items-center gap-3 mb-4 flex-wrap">
          <span className="bg-[#7F56D9] text-white px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
            {course.category || "General"}
          </span>
          <div className="flex items-center gap-0.5 text-yellow-400">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} size={14} fill="currentColor" strokeWidth={0} />
            ))}
          </div>
          <span className="text-gray-500 text-xs font-medium">03 reviews</span>
        </div>

        {/* Course Title */}
        <h4 className="text-xl font-black text-[#181d38] mb-4 line-clamp-2 hover:text-[#7F56D9] transition-colors leading-snug">
          <Link href={`/courses/${course._id}`}>
            {course.title}
          </Link>
        </h4>

        {/* Lessons & Class Type */}
        <div className="flex items-center justify-between text-gray-500 text-sm font-medium mt-auto">
          <div className="flex items-center gap-2">
            <PlayCircle size={18} className="text-[#7F56D9]/70" />
            {course.lessons?.length || 0}x Lesson
          </div>
          <div className="flex items-center gap-2">
            <BarChart size={18} className="text-[#7F56D9]/70" />
            Online Class
          </div>
        </div>

        {/* Divider */}
        <hr className="my-5 border-gray-100" />

        {/* Footer: Instructor & Link */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {course.instructor?.avatar ? (
              <Image
                src={course.instructor.avatar} 
                alt={course.instructor.name} 
                className="w-10 h-10 rounded-full object-cover" 
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#F4EBFF] flex items-center justify-center text-[#7F56D9]">
                <User size={18} />
              </div>
            )}
            <span className="font-bold text-[#181d38] text-sm truncate max-w-[120px]">
              {course.instructor?.name || "Expert Instructor"}
            </span>
          </div>
          
          <Link 
            href={`/courses/${course._id}`} 
            className="font-bold text-[#181d38] hover:text-[#7F56D9] flex items-center gap-1 text-sm transition-colors group/link"
          >
            Read More <ExternalLink size={16} className="transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}

// --- NEW SKELETON COMPONENT ---
export const CourseCardSkeleton = () => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full relative animate-pulse">
      
      {/* Image & Floating Badge Skeleton */}
      <div className="relative">
        <div className="h-56 w-full bg-gray-200"></div>
        <div className="absolute -bottom-6 right-6 w-16 h-16 bg-gray-300 rounded-full border-4 border-white z-10"></div>
      </div>

      {/* Card Content Skeleton */}
      <div className="p-6 pt-8 flex flex-col flex-1">
        
        <div className="flex items-center gap-3 mb-4">
          <div className="h-6 w-24 bg-gray-200 rounded-full"></div>
          <div className="h-4 w-20 bg-gray-100 rounded"></div>
        </div>

        <div className="h-6 w-full bg-gray-200 rounded mb-2"></div>
        <div className="h-6 w-2/3 bg-gray-200 rounded mb-8"></div>

        <div className="flex items-center justify-between mt-auto">
          <div className="h-4 w-24 bg-gray-100 rounded"></div>
          <div className="h-4 w-24 bg-gray-100 rounded"></div>
        </div>

        <hr className="my-5 border-gray-100" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-200"></div>
            <div className="h-4 w-24 bg-gray-200 rounded"></div>
          </div>
          <div className="h-4 w-20 bg-gray-100 rounded"></div>
        </div>
      </div>
    </div>
  );
};