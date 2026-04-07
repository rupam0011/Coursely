"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  Star,
  PlayCircle,
  Check,
  Clock,
  BarChart,
  BookOpen,
  Award,
  Globe,
  ShieldCheck,
  Play,
  User,
} from "lucide-react";
import api from "../../../../lib/axios";
import { ENDPOINTS } from "../../../../lib/endpoints";
import Image from "next/image";

// Helper function to load Razorpay script dynamically
const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CourseDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [isPlayingDemo, setIsPlayingDemo] = useState(false);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // 1. Fetch the specific course by ID
  const {
    data: course,
    isLoading: isCourseLoading,
    isError: isCourseError,
  } = useQuery({
    queryKey: ["course", params.id],
    queryFn: async () => {
      const response = await api.get(
        `${ENDPOINTS.courses.getAll}/${params.id}`,
      );
      return response.data.data;
    },
  });

  // 2. Fetch the reviews for this specific course
  const {
    data: reviews,
    refetch: refetchReviews
  } = useQuery({
    queryKey: ["courseReviews", params.id],
    queryFn: async () => {
      if(ENDPOINTS.reviews?.getByCourse) {
         const response = await api.get(ENDPOINTS.reviews.getByCourse(params.id));
         return response.data.data;
      }
      return []; 
    },
    enabled: !!course, 
  });

  // --- NEW: 30 SECOND DEMO LIMITER ---
  const handleTimeUpdate = (e) => {
    // Check if the video has reached 30 seconds
    if (e.target.currentTime >= 30) {
      e.target.pause(); // Pause the video
      setIsPlayingDemo(false); // Hide the video player and show the thumbnail again
      toast("Demo preview ended. Enroll to unlock the full course! 🚀", {
        icon: '🔒',
        duration: 4000,
      });
    }
  };

  // --- ENROLLMENT LOGIC (Free & Paid) ---
  const handleEnrollment = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      toast.error("Please log in to enroll in this course."); 
      router.push("/login");
      return;
    }

    setIsProcessingPayment(true);

    try {
      if (course.price === 0) {
        await api.post(
          ENDPOINTS.enrollments?.enroll || `/api/enrollments/${course._id}`,
          {}, 
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        toast.success("Success! You are now enrolled in this free course."); 
        router.push("/dashboard");
        return; 
      }

      const isLoaded = await loadRazorpayScript();
      if (!isLoaded) {
        toast.error("Payment system failed to load. Check your internet connection."); 
        setIsProcessingPayment(false);
        return;
      }

      const orderResponse = await api.post(
        ENDPOINTS.payments?.createOrder || "/api/payments/create-order",
        { courseId: course._id },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const orderData = orderResponse.data.data; 

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, 
        amount: orderData.amount, 
        currency: "INR",
        name: "Coursely",
        description: `Enrollment for ${course.title}`,
        order_id: orderData.id,

        handler: async function (response) {
          try {
            await api.post(
              ENDPOINTS.payments?.verify || "/api/payments/verify",
              {
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                courseId: course._id,
              },
              { headers: { Authorization: `Bearer ${token}` } },
            );

            toast.success("Payment Successful! Welcome to the course."); 
            router.push("/dashboard");
          } catch (verifyError) {
            console.error("Verification failed:", verifyError);
            toast.error("Payment verification failed. Please contact support."); 
          }
        },
        theme: {
          color: "#7F56D9", 
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error("Checkout Error:", error);
      toast.error( 
        error.response?.data?.message ||
          "Something went wrong with the checkout process.",
      );
    } finally {
      setIsProcessingPayment(false);
    }
  };

  // --- REVIEW SUBMISSION LOGIC ---
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    
    if (!token) {
      toast.error("Please log in to leave a review."); 
      router.push("/login");
      return;
    }

    const formData = new FormData(e.target);
    const reviewData = {
      rating: Number(formData.get("rating")),
      comment: formData.get("comment")
    };

    try {
      await api.post(
        ENDPOINTS.reviews.addReview(course._id), 
        reviewData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success("Review submitted successfully!"); 
      e.target.reset(); 
      refetchReviews(); 
      
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to submit review."); 
    }
  };

  if (isCourseLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8F9FE] pt-20">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7F56D9] mb-4"></div>
        <p className="font-bold text-[#7F56D9] tracking-widest uppercase text-sm">
          Loading Course Details...
        </p>
      </div>
    );
  }

  if (isCourseError || !course) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FE] pt-20">
        <p className="font-bold text-red-500">
          Failed to load course. It may have been removed.
        </p>
      </div>
    );
  }

  const whatYouWillLearn = [
    "Ready to begin working on real-world projects",
    "Expanded responsibilities as part of an existing role",
    "Find a new position involving this specific skill",
    "Master the core concepts from beginner to advanced",
  ];

  return (
    <div className="min-h-screen bg-white font-sans">
      {/* --- HERO / HEADER SECTION --- */}
      <div className="bg-[#F9F5FF] border-b border-gray-100 py-12 lg:py-16">
        <div className="container mx-auto px-4 lg:px-8 flex flex-col-reverse lg:flex-row gap-12 items-center">
          {/* Left Text Content */}
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-[#7F56D9] text-white px-3 py-1 rounded text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <span className="w-1.5 h-1.5 bg-white rounded-full"></span>
                {course.category}
              </span>
              <span className="bg-white text-[#7F56D9] border border-[#7F56D9]/20 px-3 py-1 rounded text-xs font-bold shadow-sm">
                {course.specialization}
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-black text-[#181d38] mb-6 leading-tight">
              {course.title}
            </h1>

            <p className="text-gray-600 text-lg mb-6 line-clamp-2">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center gap-3">
                {course.instructor?.avatar ? (
                  <Image width={1000} height={1000}
                    src={course.instructor.avatar}
                    alt="Instructor"
                    className="w-10 h-10 rounded-full object-cover shadow-sm"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#7F56D9] shadow-sm">
                    <User size={18} />
                  </div>
                )}
                <span className="font-bold text-[#181d38]">
                  {course.instructor?.name || "Expert Instructor"}
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-yellow-400 font-bold">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      size={16}
                      fill="currentColor"
                      strokeWidth={0}
                    />
                  ))}
                </div>
                <span className="text-gray-600 ml-1">4.8 ({reviews?.length || 0} reviews)</span>
              </div>
            </div>
          </div>

          {/* Right Video Thumbnail */}
          <div className="w-full lg:w-[450px] relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white bg-gray-900 aspect-video">
            {isPlayingDemo && course.lessons?.length > 0 ? (
              <video
                src={course.lessons[0].videoUrl}
                controls
                autoPlay
                className="w-full h-full object-cover"
                onTimeUpdate={handleTimeUpdate} // <--- ADDED THE LIMITER HERE!
              />
            ) : (
              <>
                <Image width={1000} height={1000}
                  src={
                    course.thumbnail !== "no-photo.jpg"
                      ? course.thumbnail
                      : "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800"
                  }
                  alt={course.title}
                  className="w-full h-full object-cover opacity-80"
                />
                <button
                  onClick={() => setIsPlayingDemo(true)}
                  className="absolute inset-0 flex items-center justify-center group"
                >
                  <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-[#7F56D9] transition-all duration-300">
                    <Play
                      className="w-6 h-6 text-[#7F56D9] group-hover:text-white ml-1"
                      fill="currentColor"
                    />
                  </div>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* --- MAIN CONTENT GRID --- */}
      <div className="container mx-auto px-4 lg:px-8 py-12">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* LEFT COLUMN: Details */}
          <div className="flex-1 w-full">
            {/* Overview */}
            <div className="mb-12">
              <h2 className="text-2xl font-black text-[#181d38] mb-4">
                Course Overview
              </h2>
              <div className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                {course.description}
                <br />
                <br />
                In this course, you will take you from the fundamentals and
                concepts all the way through a number of best practices and
                techniques. By the end of the course, you&apos;ll be all set to put
                these principles to work.
              </div>
            </div>

            {/* What You'll Learn */}
            <div className="mb-12">
              <h2 className="text-2xl font-black text-[#181d38] mb-6">
                What You&apos;ll Learn In This Course:
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {whatYouWillLearn.map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <div className="mt-1 flex-shrink-0 text-[#039855]">
                      <Check size={18} strokeWidth={3} />
                    </div>
                    <span className="text-gray-600 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Course Content (Lessons) */}
            <div className="mb-12">
              <h2 className="text-2xl font-black text-[#181d38] mb-6">
                Course Content
              </h2>
              <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <div className="bg-[#7F56D9] text-white px-6 py-4 flex justify-between items-center font-bold">
                  <span>1. All Lessons</span>
                  <span className="text-sm font-medium bg-white/20 px-3 py-1 rounded-full">
                    {course.lessons?.length || 0} lessons
                  </span>
                </div>

                <div className="bg-white">
                  {course.lessons && course.lessons.length > 0 ? (
                    course.lessons.map((lesson, index) => (
                      <div
                        key={lesson._id}
                        className="flex items-center justify-between px-6 py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <PlayCircle
                            size={18}
                            className="text-gray-400 group-hover:text-[#7F56D9]"
                          />
                          <span className="text-gray-700 text-sm font-medium">
                            1.{index + 1} {lesson.title}
                          </span>
                        </div>
                        <span className="text-xs text-gray-400 font-bold border border-gray-200 px-2 py-1 rounded">
                          Preview
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="px-6 py-8 text-center text-gray-500">
                      No lessons uploaded yet.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Instructor Section */}
            <div className="mb-12 border border-gray-100 rounded-xl p-6 sm:p-8 bg-[#F9F5FF]/30 shadow-sm">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                {course.instructor?.avatar ? (
                  <Image width={1000} height={1000}
                    src={course.instructor.avatar}
                    alt="Instructor"
                    className="w-24 h-24 rounded-full object-cover shadow-md border-4 border-white"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-white flex items-center justify-center text-[#7F56D9] shadow-md border-4 border-white flex-shrink-0">
                    <User size={40} />
                  </div>
                )}
                <div>
                  <h3 className="text-xl font-black text-[#181d38] mb-1">
                    {course.instructor?.name || "Expert Instructor"}
                  </h3>
                  <p className="text-gray-500 text-sm font-bold mb-3 uppercase tracking-wider">
                    Lead Instructor
                  </p>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {course.instructor?.bio ||
                      "I'm a passionate digital creator and educator. I love to teach design, development, and tech skills while helping others learn and grow their careers. Follow me on this journey to master your craft!"}
                  </p>
                </div>
              </div>
            </div>

            {/* Dynamic Reviews Section */}
            <div className="mb-12">
              <h2 className="text-2xl font-black text-[#181d38] mb-6 border-b border-gray-100 pb-4">
                {reviews?.length || 0} Comments
              </h2>
              <div className="space-y-6">
                {reviews && reviews.length > 0 ? (
                  reviews.map((review) => (
                    <div key={review._id} className="flex gap-4">
                      {review.user?.avatar ? (
                        <Image width={1000} height={1000} src={review.user.avatar} alt="User" className="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-gray-200" />
                      ) : (
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-gray-500">
                          {review.user?.name?.charAt(0) || "U"}
                        </div>
                      )}
                      
                      <div className="flex-1">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h5 className="font-bold text-[#181d38]">
                              {review.user?.name || "Student"}
                            </h5>
                            <span className="text-xs text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex text-yellow-400">
                            {[1, 2, 3, 4, 5].map((starValue) => (
                              <Star
                                key={starValue}
                                size={12}
                                fill={starValue <= review.rating ? "currentColor" : "none"}
                                strokeWidth={starValue <= review.rating ? 0 : 2}
                                className={starValue <= review.rating ? "" : "text-gray-300"}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-sm text-gray-600">
                          {review.comment}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 italic">No reviews yet. Be the first to leave one!</p>
                )}
              </div>
            </div>

            {/* Leave a Review Section */}
            <div className="mb-12 border border-gray-100 rounded-xl p-6 md:p-8 shadow-sm">
              <h2 className="text-xl font-black text-[#181d38] mb-6">
                Leave a Review
              </h2>
              <form className="space-y-5" onSubmit={handleReviewSubmit}>
                <div>
                  <label htmlFor="rating" className="block text-sm font-bold text-gray-700 mb-2">Select a Rating</label>
                  <select 
                    name="rating" 
                    id="rating" 
                    className="w-full md:w-1/2 px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#7F56D9] focus:ring-1 focus:ring-[#7F56D9] transition-all text-sm font-medium"
                    defaultValue=""
                    required
                  >
                    <option value="" disabled>Choose your rating...</option>
                    <option value="5">5 Stars - Excellent</option>
                    <option value="4">4 Stars - Very Good</option>
                    <option value="3">3 Stars - Average</option>
                    <option value="2">2 Stars - Poor</option>
                    <option value="1">1 Star - Terrible</option>
                  </select>
                </div>
                
                <div>
                  <label htmlFor="comment" className="block text-sm font-bold text-gray-700 mb-2">Your Review</label>
                  <textarea
                    name="comment"
                    id="comment"
                    placeholder="Tell us what you thought about this course..."
                    rows="4"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-[#7F56D9] focus:ring-1 focus:ring-[#7F56D9] transition-all text-sm resize-none"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="bg-[#181d38] hover:bg-[#7F56D9] text-white font-bold py-3 px-8 rounded-lg shadow-md transition-all text-sm uppercase tracking-widest mt-2"
                >
                  Submit Review
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT COLUMN: Sticky Sidebar */}
          <div className="w-full lg:w-[350px] flex-shrink-0">
            <div className="sticky top-28 space-y-6">
              {/* Pricing & Checkout Card */}
              <div className="bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden">
                <div className="bg-[#7F56D9] p-6 text-white flex justify-between items-end">
                  <span className="text-3xl font-black">
                    {course.price === 0 ? "Free" : `₹${course.price}`}
                  </span>
                  <span className="text-sm font-bold bg-white/20 px-3 py-1 rounded flex items-center gap-1">
                    <Clock size={14} /> Limited Offer
                  </span>
                </div>

                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-3">
                    <span className="flex items-center gap-2 text-gray-600">
                      <BarChart size={16} /> Course level
                    </span>
                    <span className="font-bold text-[#181d38]">All Levels</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-3">
                    <span className="flex items-center gap-2 text-gray-600">
                      <Clock size={16} /> Duration
                    </span>
                    <span className="font-bold text-[#181d38]">Self-paced</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-3">
                    <span className="flex items-center gap-2 text-gray-600">
                      <BookOpen size={16} /> Lessons
                    </span>
                    <span className="font-bold text-[#181d38]">
                      {course.lessons?.length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-3">
                    <span className="flex items-center gap-2 text-gray-600">
                      <Award size={16} /> Certificate
                    </span>
                    <span className="font-bold text-[#181d38]">Yes</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-gray-100 pb-3">
                    <span className="flex items-center gap-2 text-gray-600">
                      <Globe size={16} /> Language
                    </span>
                    <span className="font-bold text-[#181d38]">English</span>
                  </div>

                  {/* ENROLL NOW BUTTON WITH RAZORPAY LOGIC */}
                  <button
                    onClick={handleEnrollment}
                    disabled={isProcessingPayment}
                    className="w-full bg-[#F9F5FF] hover:bg-[#7F56D9] text-[#7F56D9] hover:text-white font-black py-4 rounded-lg mt-4 shadow-md transition-all text-lg uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessingPayment ? "Processing..." : "Enroll Now"}
                  </button>

                  <div className="mt-4 text-center">
                    <p className="text-xs font-bold text-gray-500 mb-2">
                      Secure Payment:
                    </p>
                    <div className="flex justify-center gap-2 text-gray-300">
                      <ShieldCheck size={24} />
                      {/* Payment logos go here */}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}