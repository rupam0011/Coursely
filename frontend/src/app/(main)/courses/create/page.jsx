"use client";

import { useState, useRef } from "react"; // Added useRef here
import { useForm } from "react-hook-form";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  Check,
  Play,
  Image as ImageIcon,
  FileText,
  Upload,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import api from "../../../../lib/axios";
import { ENDPOINTS } from "../../../../lib/endpoints";
import Image from "next/image";

const CATEGORIES = [
  "Development", "Business", "Design", "IT & Software", "Marketing",
  "Video Editing", "Personal Development", "Photography", "Music", "Health & Fitness",
];

const SPECIALIZATION_OPTIONS = {
  Development: ["Web Development", "Mobile Apps", "Data Science", "Game Dev", "Software Engineering"],
  Business: ["Entrepreneurship", "Communication", "Management", "Sales", "Business Strategy"],
  Design: ["UI/UX Design", "Graphic Design", "3D Animation", "Interior Design", "Fashion Design"],
  "IT & Software": ["AWS", "Cloud Computing", "Cybersecurity", "Artificial Intelligence", "DevOps"],
  Marketing: ["Digital Marketing", "Social Media Marketing", "SEO", "Branding", "Public Relations"],
  "Video Editing": ["Adobe Premiere Pro", "DaVinci Resolve", "After Effects", "Color Grading", "Mobile Video Editing"],
  "Personal Development": ["Time Management", "Leadership", "Public Speaking", "Emotional Intelligence", "Confidence"],
  Photography: ["Digital Photography", "Photography Fundamentals", "Portrait Photography", "Landscape Photography", "Video Design"],
  Music: ["Music Theory", "Music Production", "Piano", "Guitar", "Vocal Training"],
  "Health & Fitness": ["Yoga", "Nutrition", "Fitness", "Meditation", "Mental Health"],
};

export default function CreateCoursePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [activeIndex, setActiveIndex] = useState(null); 

  // --- ADDED REF FOR INPUT RESET ---
  const videoInputRef = useRef(null);

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [lessons, setLessons] = useState([]); 
  const [currentLessonTitle, setCurrentLessonTitle] = useState("");
  const [currentVideoFile, setCurrentVideoFile] = useState(null);

  const { register, handleSubmit, watch, trigger, formState: { errors } } = useForm();
  // eslint-disable-next-line react-hooks/incompatible-library
  const selectedCategory = watch("category");

  const addLessonToQueue = () => {
    if (!currentLessonTitle || !currentVideoFile) {
      return toast.error("Please provide both a title and a video for the lesson");
    }
    
    setLessons([...lessons, { 
      title: currentLessonTitle, 
      file: currentVideoFile,
      preview: URL.createObjectURL(currentVideoFile) 
    }]);
    
    setCurrentLessonTitle("");
    setCurrentVideoFile(null);

    // --- RESET THE HTML INPUT VALUE ---
    // This allows you to select the same video file again immediately
    if (videoInputRef.current) {
      videoInputRef.current.value = "";
    }

    toast.success("Lesson added to queue");
  };

  const removeLessonFromQueue = (index) => {
    setLessons(lessons.filter((_, i) => i !== index));
    if (activeIndex === index) setActiveIndex(null);
  };

  const createMutation = useMutation({
    mutationFn: async (data) => {
      const payload = { ...data, price: Number(data.price) };
      const courseRes = await api.post(ENDPOINTS.courses.create, payload);
      const courseId = courseRes.data.data._id;

      if (thumbnailFile) {
        const thumbData = new FormData();
        thumbData.append("thumbnail", thumbnailFile);
        await api.put(ENDPOINTS.courses.uploadThumbnail(courseId), thumbData);
      }

      for (const lesson of lessons) {
        const lessonData = new FormData();
        lessonData.append("title", lesson.title);
        lessonData.append("video", lesson.file);
        await api.post(ENDPOINTS.courses.addLesson(courseId), lessonData);
      }
      return courseRes.data;
    },
    onSuccess: () => {
      toast.success("Course created with all content!");
      router.push("/dashboard");
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to finalize course");
    },
  });

  const handleNext = async () => {
    const isStepValid = await trigger(["title", "description", "category", "specialization", "price"]);
    if (isStepValid) setStep(step + 1);
  };

  return (
    <div className="max-w-3xl mx-auto py-16 px-4">
      <Link href="/dashboard" className="flex items-center text-sm font-bold text-[#a435f0] mb-8">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
      </Link>

      <div className="flex justify-between mb-12 relative">
        <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-200 -z-10"></div>
        {[1, 2, 3].map((i) => (
          <div key={i} className={`flex flex-col items-center gap-2`}>
            <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 ${step >= i ? "bg-[#a435f0] border-[#a435f0] text-white" : "bg-white border-gray-300 text-gray-400"}`}>
              {step > i ? <Check className="w-5 h-5" /> : i}
            </div>
            <span className={`text-xs font-bold ${step >= i ? "text-black" : "text-gray-400"}`}>{i === 1 ? "Basics" : i === 2 ? "Media" : "Curriculum"}</span>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit((data) => createMutation.mutate(data))} className="space-y-8 bg-white p-8 border border-gray-200 shadow-sm">
        
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in duration-500">
            <h2 className="text-2xl font-bold flex items-center gap-2"><FileText className="w-6 h-6" /> Course Info</h2>
            <div className="space-y-2">
              <label className="block font-bold text-gray-800">Title</label>
              <input {...register("title", { required: true })} className="w-full p-4 border border-black outline-none" placeholder="e.g. Learn AWS" />
            </div>
            <div className="space-y-2">
              <label className="block font-bold text-gray-800">Description</label>
              <textarea {...register("description", { required: true })} rows="4" className="w-full p-4 border border-black outline-none" placeholder="What will they learn?" />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block font-bold text-gray-800">Category</label>
                <select {...register("category", { required: true })} className="w-full p-4 border border-black bg-white outline-none">
                  <option value="">Select Category</option>
                  {CATEGORIES.map((cat) => (<option key={cat} value={cat}>{cat}</option>))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block font-bold text-gray-800">Specialization</label>
                <select {...register("specialization", { required: true })} className="w-full p-4 border border-black bg-white outline-none disabled:bg-gray-100" disabled={!selectedCategory}>
                  <option value="">Select Specialization</option>
                  {selectedCategory && SPECIALIZATION_OPTIONS[selectedCategory]?.map((spec) => (<option key={spec} value={spec}>{spec}</option>))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block font-bold text-gray-800">Price (₹)</label>
              <input type="number" {...register("price", { required: true })} className="w-full p-4 border border-black outline-none" />
            </div>
            <button type="button" onClick={handleNext} className="w-full bg-black text-white font-bold py-4 hover:bg-gray-800">Next: Course Image</button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-500">
            <h2 className="text-2xl font-bold flex items-center gap-2"><ImageIcon className="w-6 h-6" /> Course Thumbnail</h2>
            <div className="border-2 border-dashed border-gray-300 p-4 text-center hover:border-black transition min-h-[200px] flex items-center justify-center relative">
              <input type="file" accept="image/*" className="hidden" id="thumb-upload" onChange={(e) => setThumbnailFile(e.target.files[0])} />
              <label htmlFor="thumb-upload" className="cursor-pointer w-full h-full flex flex-col items-center">
                {thumbnailFile ? (
                  <div className="relative w-full h-48">
                    <Image width={1000} height={1000} src={URL.createObjectURL(thumbnailFile)} alt="Preview" className="w-full h-full object-cover rounded-md" />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition"><span className="text-white font-bold">Change Image</span></div>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400 mb-4" />
                    <span className="font-bold">Click to upload course image</span>
                  </>
                )}
              </label>
            </div>
            <div className="flex gap-4">
              <button type="button" onClick={() => setStep(1)} className="flex-1 border border-black py-4 font-bold">Back</button>
              <button type="button" onClick={() => setStep(3)} className="flex-1 bg-black text-white py-4 font-bold">Next: Add Lessons</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-500">
            <h2 className="text-2xl font-bold flex items-center gap-2"><Play className="w-6 h-6" /> Curriculum Queue</h2>
            
            <div className="space-y-3">
              {lessons.map((lesson, index) => (
                <div key={index} className="border border-gray-200 rounded-md bg-white shadow-sm overflow-hidden">
                  <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition"
                    onClick={() => setActiveIndex(activeIndex === index ? null : index)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-[#a435f0] text-white rounded-full flex items-center justify-center text-xs font-bold">{index + 1}</div>
                      <span className="font-bold text-gray-800">{lesson.title}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      {activeIndex === index ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                      <button type="button" onClick={(e) => { e.stopPropagation(); removeLessonFromQueue(index); }} className="text-red-500 hover:text-red-700"><Trash2 className="w-5 h-5" /></button>
                    </div>
                  </div>
                  
                  {activeIndex === index && (
                    <div className="p-4 bg-gray-50 border-t border-gray-100">
                      <video src={lesson.preview} controls className="w-full h-48 bg-black rounded" />
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="p-6 border-2 border-black bg-gray-50 space-y-4">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-gray-700">New Lesson Title</label>
                <input value={currentLessonTitle} onChange={(e) => setCurrentLessonTitle(e.target.value)} className="w-full p-3 border border-gray-300 outline-none focus:border-black" placeholder="e.g. Introduction to AWS" />
              </div>

              <div className="border-2 border-dashed border-gray-300 p-4 text-center bg-white relative">
                {/* --- ATTACHED THE REF TO THE VIDEO INPUT --- */}
                <input 
                  ref={videoInputRef} 
                  type="file" 
                  accept="video/*" 
                  className="hidden" 
                  id="lesson-upload" 
                  onChange={(e) => setCurrentVideoFile(e.target.files[0])} 
                />
                <label htmlFor="lesson-upload" className="cursor-pointer flex flex-col items-center">
                  {currentVideoFile ? (
                    <div className="w-full">
                       <video src={URL.createObjectURL(currentVideoFile)} className="w-full h-32 bg-black rounded mb-2" />
                       <p className="text-xs font-bold text-blue-600 truncate">{currentVideoFile.name}</p>
                    </div>
                  ) : (
                    <><Upload className="w-8 h-8 text-gray-400 mb-2" /><span className="text-sm font-bold">Select Lesson Video</span></>
                  )}
                </label>
              </div>

              <button type="button" onClick={addLessonToQueue} className="w-full flex items-center justify-center gap-2 py-3 bg-white border border-black font-bold hover:bg-gray-100 transition shadow-sm"><Plus className="w-4 h-4" /> Add Lesson to Queue</button>
            </div>

            <div className="flex gap-4 pt-4 border-t">
              <button type="button" onClick={() => setStep(2)} className="flex-1 border border-black py-4 font-bold">Back</button>
              <button type="submit" disabled={createMutation.isPending || lessons.length === 0} className="flex-1 bg-[#a435f0] text-white py-4 font-bold disabled:bg-gray-400">
                {createMutation.isPending ? "Uploading Content..." : `Finish & Create Course (${lessons.length} Lessons)`}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}