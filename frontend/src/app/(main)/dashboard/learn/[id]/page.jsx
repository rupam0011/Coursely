"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { 
  ArrowLeft, PlayCircle, CheckCircle2, Circle, 
  Trophy, BookOpen 
} from "lucide-react";
import api from "../../../../../lib/axios";
import { ENDPOINTS } from "../../../../../lib/endpoints";
import toast from "react-hot-toast";
import Image from "next/image";

export default function LearningEnvironment() {
  const params = useParams();
  const queryClient = useQueryClient();
  const [activeLesson, setActiveLesson] = useState(null);
  
  // --- NEW: Watch Time Tracking State ---
  const [isPlaying, setIsPlaying] = useState(false);

  // 1. Fetch Course Content (Videos)
  const { data: courseData, isLoading: isCourseLoading } = useQuery({
    queryKey: ["courseContent", params.id],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.courses.watch(params.id));
      return response.data.data;
    },
  });

  // 2. Fetch User's Progress
  const { data: progressData, isLoading: isProgressLoading } = useQuery({
    queryKey: ["courseProgress", params.id],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.courses.getProgress(params.id));
      // Returns { completedLessons: ["id1", "id2"] }
      return response.data.data; 
    },
  });

  // 3. Mutation to Mark Lesson Complete
  const markCompleteMutation = useMutation({
    mutationFn: async (lessonId) => {
      return await api.post(ENDPOINTS.courses.markLessonComplete(params.id, lessonId));
    },
    onSuccess: () => {
      toast.success("Lesson marked as complete!");
      // Automatically refresh the progress data so the checkbox turns green
      queryClient.invalidateQueries(["courseProgress", params.id]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update progress");
    }
  });

  // Automatically set the first lesson as active when data loads
  useEffect(() => {
    if (courseData?.lessons?.length > 0 && !activeLesson) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveLesson(courseData.lessons[0]);
    }
  }, [courseData, activeLesson]);

  // --- NEW: Background Watch Time Tracker ---
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        // Silently send 10 seconds to the backend in the background every 10 seconds
        if (ENDPOINTS.courses.updateWatchTime) {
          api.put(ENDPOINTS.courses.updateWatchTime(params.id), { seconds: 10 })
             .catch(err => console.error("Watch time sync failed", err));
        }
      }, 10000); 
    }
    // Cleanup interval if they pause the video, switch lessons, or leave the page
    return () => clearInterval(interval);
  }, [isPlaying, params.id]);

  if (isCourseLoading || isProgressLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#101828]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7F56D9]"></div>
      </div>
    );
  }

  if (!courseData) return <div className="p-10 text-center">Course not found.</div>;

  const lessons = courseData.lessons || [];
  const completedLessonIds = progressData?.completedLessons || [];
  
  // Calculate Progress Percentage
  const progressPercentage = lessons.length > 0 
    ? Math.round((completedLessonIds.length / lessons.length) * 100) 
    : 0;

  // Handlers
  const handleLessonChange = (lesson) => {
    setActiveLesson(lesson);
  };

  const handleMarkComplete = () => {
    if (activeLesson && !completedLessonIds.includes(activeLesson._id)) {
      markCompleteMutation.mutate(activeLesson._id);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FE] flex flex-col font-sans">
      
      {/* TOP NAVIGATION BAR */}
      <header className="bg-[#101828] text-white h-16 flex items-center px-6 justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="text-gray-400 hover:text-white transition-colors">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div className="h-6 w-px bg-gray-700"></div>
          <h1 className="font-bold text-sm md:text-base line-clamp-1">{courseData.title}</h1>
        </div>
        
        {/* Progress Bar Header */}
        <div className="hidden md:flex items-center gap-4">
          <div className="text-sm font-bold flex items-center gap-2">
            <Trophy className={`w-4 h-4 ${progressPercentage === 100 ? 'text-yellow-400' : 'text-gray-400'}`} />
            Your Progress: {progressPercentage}%
          </div>
          <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#7F56D9] transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            ></div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col lg:flex-row h-[calc(100vh-64px)] overflow-hidden">
        
        {/* LEFT SIDE: VIDEO PLAYER */}
        <main className="flex-1 flex flex-col bg-black overflow-y-auto">
          {/* Video Container */}
          <div className="w-full h-[50%] aspect-video bg-black relative flex-shrink-0 border-b border-gray-800">
            {activeLesson ? (
              <video 
                key={activeLesson._id} // Forces video to reload when lesson changes
                src={activeLesson.videoUrl} 
                controls 
                autoPlay 
                
                // --- NEW: Tracking Events ---
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onEnded={() => {
                  setIsPlaying(false);
                  handleMarkComplete();
                }} 
                // -----------------------------

                className="w-full h-full object-contain"
                controlsList="nodownload"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                Select a lesson to begin
              </div>
            )}
          </div>

          {/* Video Details & Action Area */}
          <div className="p-6 md:p-8 bg-white flex-1">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl md:text-3xl font-black text-[#101828] mb-6">
                {activeLesson?.title || "Course Introduction"}
              </h2>
              
              <div className="flex items-center justify-between border-t border-b border-gray-100 py-6">
                <div className="flex items-center gap-4">
                  {courseData.instructor?.avatar ? (
                    <Image width={1000} height={1000} src={courseData.instructor.avatar} className="w-12 h-12 rounded-full object-cover" alt="Instructor" />
                  ) : (
                    <div className="w-12 h-12 bg-[#F4EBFF] text-[#7F56D9] rounded-full flex items-center justify-center font-bold">
                      {courseData.instructor?.name?.charAt(0) || "I"}
                    </div>
                  )}
                  <div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Instructor</p>
                    <p className="font-bold text-[#101828]">{courseData.instructor?.name || "Expert"}</p>
                  </div>
                </div>

                {/* Mark as Complete Button */}
                <button 
                  onClick={handleMarkComplete}
                  disabled={completedLessonIds.includes(activeLesson?._id) || markCompleteMutation.isLoading}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all ${
                    completedLessonIds.includes(activeLesson?._id) 
                      ? "bg-green-100 text-green-700 cursor-default" 
                      : "bg-[#7F56D9] text-white hover:bg-[#6941C6] shadow-md"
                  }`}
                >
                  {completedLessonIds.includes(activeLesson?._id) ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" /> Completed
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-5 h-5" /> Mark as Complete
                    </>
                  )}
                </button>
              </div>

              <div className="mt-8 text-gray-600 leading-relaxed whitespace-pre-wrap">
                {courseData.description}
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT SIDE: COURSE PLAYLIST SIDEBAR */}
        <aside className="w-full lg:w-96 bg-white border-l border-gray-200 overflow-y-auto flex-shrink-0 shadow-[-10px_0_15px_-3px_rgba(0,0,0,0.05)] z-10">
          <div className="p-6 bg-gray-50 border-b border-gray-200 sticky top-0 z-20">
            <h3 className="font-black text-lg text-[#101828] mb-1 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#7F56D9]" /> Course Content
            </h3>
            <p className="text-sm font-medium text-gray-500">
              {completedLessonIds.length} of {lessons.length} lessons completed
            </p>
          </div>

          <div className="divide-y divide-gray-100">
            {lessons.map((lesson, index) => {
              const isCompleted = completedLessonIds.includes(lesson._id);
              const isActive = activeLesson?._id === lesson._id;

              return (
                <button
                  key={lesson._id}
                  onClick={() => handleLessonChange(lesson)}
                  className={`w-full text-left p-4 md:p-6 transition-all hover:bg-gray-50 flex items-start gap-4 ${
                    isActive ? "bg-[#F9F5FF] border-l-4 border-l-[#7F56D9]" : "border-l-4 border-l-transparent"
                  }`}
                >
                  <div className="mt-0.5 flex-shrink-0">
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    ) : isActive ? (
                      <PlayCircle className="w-5 h-5 text-[#7F56D9]" />
                    ) : (
                      <Circle className="w-5 h-5 text-gray-300" />
                    )}
                  </div>
                  <div className="flex-1">
                    <p className={`text-sm font-medium leading-snug mb-1 ${isActive ? "text-[#7F56D9] font-bold" : "text-[#101828]"}`}>
                      {index + 1}. {lesson.title}
                    </p>
                    <p className="text-xs text-gray-400 flex items-center gap-1">
                      <PlayCircle className="w-3 h-3" /> Video
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

      </div>
    </div>
  );
}