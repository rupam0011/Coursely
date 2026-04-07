"use client";

import React, { useState, useMemo, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Info, Filter } from "lucide-react";
import api from "../../../lib/axios";
import { ENDPOINTS } from "../../../lib/endpoints";

import CourseFilterSidebar from "../../../components/course-sidebar/CourseFilterSidebar";
import HorizontalCourseCard from "../../../ui/horizontal-coursecard/HorizontalCourseCard";

// We separate the actual content into an inner component to wrap it in Suspense
function CoursesContent() {
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get("category");

  // --- FILTER STATES ---
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState(categoryFromUrl || "All");
  const [selectedSpecializations, setSelectedSpecializations] = useState([]);
  const [selectedPrices, setSelectedPrices] = useState([]); // 'free' or 'paid'
  const [selectedRating, setSelectedRating] = useState(null);

  // Update category if the URL changes while we are on the page
  useEffect(() => {
    if (categoryFromUrl) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedCategory(categoryFromUrl);
    }
  }, [categoryFromUrl]);

  // Fetch Categories
  const { data: categories } = useQuery({
    queryKey: ["allCourseCategories"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.categories.getAll);
      return response.data.data;
    },
  });

  // Fetch Courses
  const { data: courses, isLoading } = useQuery({
    queryKey: ["allCourses"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.courses.getAll);
      return response.data.data;
    },
  });

  // --- FILTERING LOGIC ---
  const filteredCourses = useMemo(() => {
    if (!courses) return [];

    return courses.filter((course) => {
      // 1. Category Filter
      if (selectedCategory !== "All" && course.category !== selectedCategory) return false;

      // 2. Specialization Filter
      if (selectedSpecializations.length > 0 && !selectedSpecializations.includes(course.specialization)) return false;

      // 3. Price Filter
      if (selectedPrices.length > 0) {
        const isFree = course.price === 0;
        if (selectedPrices.includes("free") && !isFree && !selectedPrices.includes("paid")) return false;
        if (selectedPrices.includes("paid") && isFree && !selectedPrices.includes("free")) return false;
      }

      // 4. Rating Filter
      const courseRating = course.rating || 5; 
      if (selectedRating && courseRating < selectedRating) return false;

      return true;
    });
  }, [courses, selectedCategory, selectedSpecializations, selectedPrices, selectedRating]);

  // Handler for category change
  const handleCategoryChange = (catName) => {
    setSelectedCategory(catName);
    setSelectedSpecializations([]); // Reset specializations
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* --- 1. SUB-NAVBAR (Categories) --- */}
      <div className="w-full bg-white shadow-sm border-b border-gray-200 py-3 overflow-x-auto scrollbar-hide">
        <div className="flex items-center justify-start lg:justify-center gap-6 lg:gap-8 px-6 lg:px-8 text-[15px] font-medium text-gray-600 min-w-max">
          <button 
            onClick={() => handleCategoryChange("All")}
            className={`transition-colors cursor-pointer pb-1 border-b-2 ${selectedCategory === "All" ? "text-[#7F56D9] border-[#7F56D9] font-bold" : "border-transparent hover:text-[#7F56D9]"}`}
          >
            All Courses
          </button>
          {categories?.map((cat) => (
            <button 
              key={cat._id} 
              onClick={() => handleCategoryChange(cat.name)}
              className={`transition-colors cursor-pointer pb-1 border-b-2 ${selectedCategory === cat.name ? "text-[#7F56D9] border-[#7F56D9] font-bold" : "border-transparent hover:text-[#7F56D9]"}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* --- MAIN CONTENT AREA --- */}
      <div className="container mx-auto px-4 lg:px-8 py-8 ">
        <div className="mb-6">
          <h1 className="text-3xl font-black text-[#181d38] mb-4">
            {selectedCategory === "All" ? "All Development Courses" : `${selectedCategory} Courses`}
          </h1>
          <div className="flex items-center gap-3 bg-white border border-gray-200 p-4 rounded-lg text-sm text-gray-700 font-medium">
            <Info className="text-[#7F56D9] w-5 h-5 flex-shrink-0" />
            Not sure? All courses have a 30-day money-back guarantee.
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="flex items-center gap-2 border border-gray-800 px-4 py-2 font-bold text-sm hover:bg-gray-50 transition-colors rounded"
          >
            <Filter size={16} /> Filter
          </button>
          <span className="font-bold text-gray-500 text-sm">
            {filteredCourses.length.toLocaleString()} results
          </span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* SIDEBAR */}
          <aside className={`w-full lg:w-1/4 flex-shrink-0 transition-all duration-300 ${isSidebarOpen ? "block" : "hidden"}`}>
            <CourseFilterSidebar 
              categories={categories} 
              selectedCategory={selectedCategory}
              selectedSpecializations={selectedSpecializations}
              setSelectedSpecializations={setSelectedSpecializations}
              selectedPrices={selectedPrices}
              setSelectedPrices={setSelectedPrices}
              selectedRating={selectedRating}
              setSelectedRating={setSelectedRating}
            />
          </aside>

          {/* COURSE LIST */}
          <main className={`w-full transition-all duration-300 ${isSidebarOpen ? "lg:w-3/4" : "lg:w-full"}`}>
            {isLoading ? (
              <div className="flex justify-center py-20">
                <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#7F56D9]"></div>
              </div>
            ) : filteredCourses.length > 0 ? (
              <div className="flex flex-col">
                {filteredCourses.map((course) => (
                  <HorizontalCourseCard key={course._id} course={course} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-lg border border-gray-100">
                <h3 className="text-xl font-bold text-gray-500">No courses match your filters</h3>
                <button 
                  onClick={() => {
                    setSelectedCategory("All");
                    setSelectedSpecializations([]);
                    setSelectedPrices([]);
                    setSelectedRating(null);
                  }}
                  className="mt-4 text-[#7F56D9] font-bold hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

// 6. The main export wrapped in Suspense (Required by Next.js when using useSearchParams)
export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FE]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7F56D9]"></div>
      </div>
    }>
      <CoursesContent />
    </Suspense>
  );
}