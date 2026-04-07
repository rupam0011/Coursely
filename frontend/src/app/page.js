
"use client";

import Footer from "../components/footer/Footer";
import About from "../components/about/About";
import Categories from "../components/categories/Categories";
import PopularCourses from "../components/courses/Courses";
import Hero from "../components/hero/Hero";
import Instructors from "../components/instructors/Instructors";
import Services from "../components/services/Services";
import Testimonials from "../components/testimonials/Testimonials";
import React, { useState, useEffect } from "react";


const LandingPage = () => {
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsSticky(window.scrollY > 100);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="font-sans text-gray-900 bg-white selection:bg-[#7F56D9] selection:text-white">
      {/* <Navbar isSticky={isSticky} /> */}
      <Hero />
      <Services />
      <About />
      <Categories />
      <PopularCourses />
      <Instructors />
      <Testimonials />
      {/* <Footer /> */}
    </div>
  );
};

export default LandingPage;