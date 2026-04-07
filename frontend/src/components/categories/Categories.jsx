"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import api from "../../lib/axios";
import { ENDPOINTS } from "../../lib/endpoints";
import Image from "next/image";

const Categories = () => {
  // 1. Fetch from the NEW Category endpoint managed by the Admin
  const { data: adminCategories, isLoading } = useQuery({
    queryKey: ["courseCategories"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.categories.getAll);
      return response.data.data;
    },
  });

  // 2. Prepare exactly 4 categories for the grid layout
  const getDisplayCategories = () => {
    const list = adminCategories ? [...adminCategories] : [];
    
    // Fallbacks just in case the Admin hasn't created 4 categories yet
    const fallbacks = [
      { _id: 'f1', name: "Development", image: "https://images.unsplash.com/photo-1498050108023?w=800" },
      { _id: 'f2', name: "Design", image: "https://images.unsplash.com/photo-1626785774573?w=400" },
      { _id: 'f3', name: "Video Editing", image: "https://images.unsplash.com/photo-1536240478700?w=400" },
      { _id: 'f4', name: "Marketing", image: "https://images.unsplash.com/photo-1460925895917?w=600" }
    ];

    // Pad the list until we have at least 4 items so the grid doesn't break
    while (list.length < 4) {
      list.push(fallbacks[list.length]);
    }
    
    return list;
  };

  const categories = getDisplayCategories();

  // --- SKELETON LOADER STATE ---
  if (isLoading) {
    return (
      <section className="py-24 container mx-auto px-6">
        {/* Header Skeleton */}
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-16 gap-4">
          <div className="text-left space-y-3">
            <div className="h-4 w-32 bg-gray-200 animate-pulse rounded"></div>
            <div className="h-10 w-64 md:w-96 bg-gray-200 animate-pulse rounded"></div>
          </div>
          <div className="h-6 w-40 bg-gray-200 animate-pulse rounded"></div>
        </div>

        {/* The Fixed Grid Layout - Skeleton Version */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[600px]">
          <div className="lg:col-span-7 grid grid-rows-2 gap-4 h-[600px] lg:h-full min-h-0">
            <CategorySkeleton className="w-full h-full" />
            <div className="grid grid-cols-2 gap-4 h-full min-h-0">
              <CategorySkeleton className="w-full h-full" />
              <CategorySkeleton className="w-full h-full" />
            </div>
          </div>
          <div className="lg:col-span-5 h-[300px] lg:h-full min-h-0">
            <CategorySkeleton className="w-full h-full" />
          </div>
        </div>
      </section>
    );
  }

  // --- LOADED STATE ---
  return (
    <section className="py-24 container mx-auto px-6">
      
      {/* --- UPDATED HEADER WITH VIEW ALL LINK --- */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end mb-16 gap-4">
        <div className="text-left">
          <h6 className="uppercase font-black text-[#7F56D9] tracking-widest mb-2">
            Categories
          </h6>
          <h1 className="text-4xl font-black text-[#181d38]">
            Course Categories
          </h1>
        </div>
        <Link 
          href="/categories" 
          className="inline-flex items-center gap-2 font-bold text-[#7F56D9] hover:text-[#181d38] transition-colors pb-1 border-b-2 border-transparent hover:border-[#181d38]"
        >
          View All Categories <ArrowRight size={20} />
        </Link>
      </div>

      {/* --- THE FIXED GRID LAYOUT --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:h-[600px]">
        
        {/* Left Side (7 Columns) - Added min-h-0 to stop intrinsic stretching */}
        <div className="lg:col-span-7 grid grid-rows-2 gap-4 h-[600px] lg:h-full min-h-0">
          
          {/* Slot 1: Large Top Left */}
          <CategoryCard category={categories[0]} className="w-full h-full" />

          {/* Slots 2 & 3: Small Bottom Left & Right */}
          <div className="grid grid-cols-2 gap-4 h-full min-h-0">
            <CategoryCard category={categories[1]} className="w-full h-full" />
            <CategoryCard category={categories[2]} className="w-full h-full" />
          </div>
        </div>

        {/* Slot 4: Tall Right - Added min-h-0 */}
        <div className="lg:col-span-5 h-[300px] lg:h-full min-h-0">
          <CategoryCard category={categories[3]} className="w-full h-full" />
        </div>

      </div>
    </section>
  );
};

// --- HELPER SUB-COMPONENTS ---

const CategoryCard = ({ category, className = "" }) => (
  <Link href={`/courses?category=${encodeURIComponent(category.name)}`}
  className={`relative group overflow-hidden rounded-xl bg-gray-100 block ${className}`}>
    <Image width={1000} height={1000}
      src={category.image} 
      // Added absolute inset-0 to decouple image resolution from grid cell size
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
      alt={category.name}
    />
    
    {/* Added z-10 so the label stays above the absolute image */}
    <div className="absolute bottom-0 right-0 bg-white m-1 p-4 text-center shadow-lg rounded-tl-xl rounded-br-xl z-10 min-w-[120px]">
      <h5 className="font-black text-[#181d38] whitespace-nowrap">{category.name}</h5>
      <small className="text-[#7F56D9] font-bold">
        {category.courseCount !== undefined ? `${category.courseCount} Courses` : "Explore"}
      </small>
    </div>
  </Link>
);

const CategorySkeleton = ({ className = "" }) => (
  <div className={`relative overflow-hidden rounded-xl bg-gray-200 animate-pulse ${className}`}>
    <div className="absolute bottom-0 right-0 bg-white m-1 p-4 w-32 h-16 shadow-lg rounded-tl-xl rounded-br-xl z-10 flex flex-col justify-center items-center gap-2">
      <div className="w-20 h-4 bg-gray-200 rounded"></div>
      <div className="w-12 h-3 bg-gray-100 rounded"></div>
    </div>
  </div>
);

export default Categories;