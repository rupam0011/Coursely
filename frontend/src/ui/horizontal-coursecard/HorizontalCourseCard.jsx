import React from 'react';
import Link from 'next/link';
import { Star, PlayCircle } from 'lucide-react';
import Image from 'next/image';

export default function HorizontalCourseCard({ course }) {
  return (
    <Link href={`/courses/${course._id}`} className="group flex flex-col sm:flex-row gap-4 p-4 border-b border-gray-200 hover:bg-gray-50 transition-colors cursor-pointer">
      
      {/* Thumbnail (Left) */}
      <div className="w-full sm:w-64 h-36 flex-shrink-0 relative overflow-hidden bg-gray-200 rounded-md border border-gray-200">
        {course.thumbnail && course.thumbnail !== "no-photo.jpg" ? (
          <Image
            src={course.thumbnail} 
            alt={course.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            width={256}
            height={144}
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#7F56D9] to-[#6941C6] flex items-center justify-center">
            <PlayCircle className="text-white w-12 h-12 opacity-40" />
          </div>
        )}
      </div>

      {/* Course Details (Middle) */}
      <div className="flex-1 flex flex-col justify-start py-1">
        <h3 className="text-lg font-bold text-[#181d38] leading-tight mb-1 group-hover:text-[#7F56D9] transition-colors line-clamp-2">
          {course.title}
        </h3>
        <p className="text-sm text-gray-600 line-clamp-2 mb-1">
          {course.description || "Learn everything you need to know in this comprehensive course."}
        </p>
        <p className="text-xs text-gray-500 mb-1">
          {course.instructor?.name || "Expert Instructor"}
        </p>
        
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-bold text-amber-600">4.7</span>
          <div className="flex items-center text-yellow-400">
            {[1, 2, 3, 4].map((s) => <Star key={s} size={14} fill="currentColor" strokeWidth={0} />)}
            <Star size={14} fill="currentColor" strokeWidth={0} className="opacity-50" />
          </div>
          <span className="text-xs text-gray-500">(1,234)</span>
        </div>

        <div className="text-xs text-gray-500 flex items-center gap-2">
          <span>{course.lessons?.length || 0} total lessons</span>
          <span>•</span>
          <span>All Levels</span>
        </div>

        {/* Badges */}
        <div className="flex gap-2 mt-2">
          {course.isPremium && (
            <span className="bg-[#7F56D9] text-white text-[10px] font-bold uppercase px-2 py-1 rounded">Premium</span>
          )}
          {course.price > 0 && (
            <span className="bg-yellow-100 text-yellow-800 text-[10px] font-bold uppercase px-2 py-1 rounded">Bestseller</span>
          )}
        </div>
      </div>

      {/* Price (Right) */}
      <div className="sm:w-24 text-right pt-1">
        <h4 className="text-lg font-black text-[#181d38]">
          {course.price === 0 ? "Free" : `₹${course.price}`}
        </h4>
      </div>
      
    </Link>
  );
}