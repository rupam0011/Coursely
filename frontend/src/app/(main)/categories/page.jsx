"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowLeft, Layers, Compass } from "lucide-react";
import api from "../../../lib/axios"; // Adjust path if necessary based on your folder structure
import { ENDPOINTS } from "../../../lib/endpoints";
import Image from "next/image";

export default function AllCategoriesPage() {
  // Fetch all categories from the Admin endpoint
  const {
    data: categories,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["allCourseCategories"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.categories.getAll);
      return response.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FE]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7F56D9] mb-4"></div>
        <p className="font-bold text-[#7F56D9] tracking-widest uppercase text-sm">
          Loading Categories...
        </p>
      </div>
    );
  }

  if (isError || !categories) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FE]">
        <p className="font-bold text-red-500">
          Failed to load categories. Please try again.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FE] pt-10 pb-24 font-sans selection:bg-[#7F56D9] selection:text-white">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Navigation & Header */}
        <div className="mb-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#7F56D9] transition-colors mb-6"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <h1 className="text-4xl md:text-5xl font-black text-[#101828]">
                All Categories
              </h1>
              <p className="text-gray-500 mt-4 max-w-2xl font-medium">
                Browse our complete collection of subjects. Find the perfect
                course to advance your career or learn a new skill today.
              </p>
            </div>

            <div className="bg-white px-6 py-3 rounded-full shadow-sm border border-gray-100 font-bold text-[#101828]">
              <span className="text-[#7F56D9]">{categories.length}</span>{" "}
              Categories Available
            </div>
          </div>
        </div>

        {/* Categories Grid */}
        {categories.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {categories.map((category) => (
              <Link
                href={`/courses?category=${encodeURIComponent(category.name)}`}
                key={category._id}
                className="group relative h-80 rounded-[24px] overflow-hidden bg-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 block"
              >
                {/* Background Image */}
                <Image width={1000} height={1000}
                  src={
                    category.image ||
                    "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800"
                  }
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  alt={category.name}
                />

                {/* Dark Gradient Overlay for text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#101828]/90 via-[#101828]/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500"></div>

                {/* Content Info */}
                <div className="absolute bottom-0 left-0 w-full p-6 flex flex-col justify-end h-full">
                  <h3 className="text-2xl font-black text-white mb-1 group-hover:text-[#7F56D9] transition-colors line-clamp-2">
                    {category.name}
                  </h3>

                  <div className="flex items-center gap-2 mt-2 opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    <span className="bg-[#7F56D9] text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full">
                      {category.specializations?.length || 0} Specializations
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-[32px] p-16 text-center shadow-sm border border-gray-100">
            <Layers className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-black text-[#101828] mb-2">
              No Categories Found
            </h3>
            <p className="text-gray-500">
              Check back later once the admin adds new learning topics.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
