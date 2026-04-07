"use client";

import { useState, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter, useParams } from "next/navigation";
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
  Save,
} from "lucide-react";

import api from "../../../../../../../lib/axios";
import { ENDPOINTS } from "../../../../../../../lib/endpoints";
import Image from "next/image";

const CATEGORIES = [
  "Development",
  "Business",
  "Design",
  "IT & Software",
  "Marketing",
  "Video Editing",
  "Personal Development",
  "Photography",
  "Music",
  "Health & Fitness",
];
const SPECIALIZATION_OPTIONS = {
  "IT & Software": [
    "AWS",
    "Cloud Computing",
    "Cybersecurity",
    "Artificial Intelligence",
    "DevOps",
  ],
  Development: [
    "Web Development",
    "Mobile Apps",
    "Data Science",
    "Game Dev",
    "Software Engineering",
  ],
  Design: [
    "UI/UX Design",
    "Graphic Design",
    "3D Animation",
    "Interior Design",
    "Fashion Design",
  ],
  Business: [
    "Entrepreneurship",
    "Communication",
    "Management",
    "Sales",
    "Business Strategy",
  ],
  Marketing: [
    "Digital Marketing",
    "Social Media Marketing",
    "SEO",
    "Branding",
    "Public Relations",
  ],
  "Video Editing": [
    "DaVinci DaVinci ResolveDaVinci Resolve da DaVinci DaVinci Resolve",
    "Color Grading",
    "Mobile Video Editing",
  ],
  "Personal Development": [
    "Time Management",
    "Leadership",
    "Emotional Intelligence",
  ],
  Photography: ["Fundamentals", "Portrait", "Landscape"],
  Music: ["Piano", "Guitar", "Vocal"],
  "Health & Fitness": ["Yoga", "Nutrition", "Mental Health"],
};

export default function EditCourseMultiStep() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(1);
  const [activeIndex, setActiveIndex] = useState(null);
  const videoInputRef = useRef(null);

  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [newLessons, setNewLessons] = useState([]);
  const [currentLessonTitle, setCurrentLessonTitle] = useState("");
  const [currentVideoFile, setCurrentVideoFile] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    reset,
    formState: { errors },
  } = useForm();
  // eslint-disable-next-line react-hooks/incompatible-library
  const selectedCategory = watch("category");

  const { data: course, isLoading } = useQuery({
    queryKey: ["editCourse", id],
    queryFn: () =>
      api.get(ENDPOINTS.courses.getById(id)).then((res) => res.data.data),
  });

  useEffect(() => {
    if (course) reset(course);
  }, [course, reset]);

  // --- NEW: DELETE FULL COURSE MUTATION ---
  const deleteFullCourseMutation = useMutation({
    mutationFn: () => api.delete(ENDPOINTS.courses.delete(id)),
    onSuccess: () => {
      toast.success("Course removed from platform");
      router.push("/dashboard");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Deletion failed"),
  });

  const publishMutation = useMutation({
    mutationFn: (status) =>
      api.put(ENDPOINTS.courses.update(id), { isPublished: status }),
    onSuccess: (res) => {
      const status = res.data.data.isPublished ? "Published" : "Unpublished";
      toast.success(`Course ${status} successfully!`);
      queryClient.invalidateQueries(["editCourse", id]);
    },
  });

  const addLessonToQueue = () => {
    if (!currentLessonTitle || !currentVideoFile)
      return toast.error("Provide title and video");
    setNewLessons([
      ...newLessons,
      {
        title: currentLessonTitle,
        file: currentVideoFile,
        preview: URL.createObjectURL(currentVideoFile),
      },
    ]);
    setCurrentLessonTitle("");
    setCurrentVideoFile(null);
    if (videoInputRef.current) videoInputRef.current.value = "";
    toast.success("Lesson added to queue");
  };

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      await api.put(ENDPOINTS.courses.update(id), {
        ...data,
        price: Number(data.price),
      });
      if (thumbnailFile) {
        const thumbData = new FormData();
        thumbData.append("thumbnail", thumbnailFile);
        await api.put(ENDPOINTS.courses.uploadThumbnail(id), thumbData);
      }
      for (const lesson of newLessons) {
        const lessonData = new FormData();
        lessonData.append("title", lesson.title);
        lessonData.append("video", lesson.file);
        await api.post(ENDPOINTS.courses.addLesson(id), lessonData);
      }
    },
    onSuccess: () => {
      toast.success("Course updated successfully!");
      queryClient.invalidateQueries(["editCourse", id]);
      router.push("/dashboard");
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Update failed"),
  });

  const deleteLessonMutation = useMutation({
    mutationFn: async (lessonId) =>
      api.delete(`${ENDPOINTS.courses.getById(id)}/lessons/${lessonId}`),
    onSuccess: () => {
      toast.success("Lesson deleted permanently");
      queryClient.invalidateQueries(["editCourse", id]);
    },
    onError: () => toast.error("Failed to delete lesson"),
  });

  if (isLoading)
    return (
      <div className="p-20 text-center font-bold">Loading Course Data...</div>
    );

  return (
    <div className="max-w-3xl mx-auto py-16 px-4">
      <Link
        href="/dashboard"
        className="flex items-center text-sm font-bold text-[#a435f0] mb-8"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
      </Link>

      <div className="flex justify-between mb-12 relative">
        <div className="absolute top-5 left-0 w-full h-0.5 bg-gray-200 -z-10"></div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border-2 ${step >= i ? "bg-[#a435f0] border-[#a435f0] text-white" : "bg-white border-gray-300 text-gray-400"}`}
            >
              {step > i ? <Check className="w-5 h-5" /> : i}
            </div>
            <span
              className={`text-xs font-bold ${step >= i ? "text-black" : "text-gray-400"}`}
            >
              {i === 1 ? "Basics" : i === 2 ? "Media" : "Curriculum"}
            </span>
          </div>
        ))}
      </div>

      <form
        onSubmit={handleSubmit((data) => updateMutation.mutate(data))}
        className="space-y-8 bg-white p-8 border border-gray-200 shadow-sm rounded-3xl"
      >
        {step === 1 && (
          <div className="space-y-6 animate-in fade-in duration-500">
            {/* --- VISIBILITY CARD --- */}
            <div className="bg-[#F4EBFF] p-6 rounded-[24px] border border-[#a435f0]/20 mb-8 flex items-center justify-between shadow-sm">
              <div className="pr-4">
                <h3 className="font-bold text-[#101828] text-lg flex items-center gap-2">
                  Visibility:{" "}
                  {course?.isPublished ? (
                    <span className="text-green-600 flex items-center gap-1">
                      <Check className="w-4 h-4" /> Published
                    </span>
                  ) : (
                    <span className="text-orange-600">Draft</span>
                  )}
                </h3>
                <p className="text-xs text-gray-500 mt-1">
                  {course?.isPublished
                    ? "Your course is live and visible to students."
                    : "This course is hidden. Publish it to make it visible."}
                </p>
              </div>
              <button
                type="button"
                onClick={() => publishMutation.mutate(!course?.isPublished)}
                disabled={publishMutation.isPending}
                className={`px-6 py-3 rounded-xl font-bold transition-all shadow-md ${course?.isPublished ? "bg-white text-red-600 hover:bg-red-50" : "bg-[#a435f0] text-white hover:bg-[#8710d8]"}`}
              >
                {publishMutation.isPending
                  ? "..."
                  : course?.isPublished
                    ? "Unpublish"
                    : "Go Live"}
              </button>
            </div>

            <h2 className="text-2xl font-bold flex items-center gap-2">
              <FileText /> Edit Info
            </h2>
            <div className="space-y-2">
              <label className="block font-bold text-gray-800">Title</label>
              <input
                {...register("title", { required: true })}
                className="w-full p-4 border border-black outline-none rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <label className="block font-bold text-gray-800">
                Description
              </label>
              <textarea
                {...register("description", { required: true })}
                rows="4"
                className="w-full p-4 border border-black outline-none rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block font-bold text-gray-800">
                  Category
                </label>
                <select
                  {...register("category")}
                  className="w-full p-4 border border-black bg-white outline-none rounded-xl"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="block font-bold text-gray-800">
                  Specialization
                </label>
                <select
                  {...register("specialization")}
                  className="w-full p-4 border border-black bg-white outline-none rounded-xl"
                >
                  {selectedCategory &&
                    SPECIALIZATION_OPTIONS[selectedCategory]?.map((spec) => (
                      <option key={spec} value={spec}>
                        {spec}
                      </option>
                    ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <label className="block font-bold text-gray-800">Price (₹)</label>
              <input
                type="number"
                {...register("price")}
                className="w-full p-4 border border-black outline-none rounded-xl"
              />
            </div>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-full bg-black text-white py-4 font-bold rounded-xl hover:bg-gray-800"
            >
              Next: Update Media
            </button>

            {/* --- DANGER ZONE --- */}
            <div className="pt-8 mt-12 border-t border-red-100 bg-red-50/30 p-6 rounded-[24px]">
              <h4 className="text-red-600 font-bold mb-1 flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Danger Zone
              </h4>
              <p className="text-gray-500 text-xs mb-4">
                Deleting this course will permanently remove all lessons and
                data. This cannot be undone.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      "FINAL WARNING: Delete this entire course forever?",
                    )
                  )
                    deleteFullCourseMutation.mutate();
                }}
                className="border border-red-200 text-red-600 px-6 py-3 rounded-xl font-bold hover:bg-red-600 hover:text-white transition-all"
              >
                Delete Course Forever
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: THUMBNAIL */}
        {step === 2 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-500">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <ImageIcon /> Thumbnail
            </h2>
            <div className="border-2 border-dashed border-gray-300 p-4 text-center min-h-[200px] flex items-center justify-center relative hover:border-black transition">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                id="thumb-edit"
                onChange={(e) => setThumbnailFile(e.target.files[0])}
              />
              <label
                htmlFor="thumb-edit"
                className="cursor-pointer w-full h-full flex flex-col items-center"
              >
                {thumbnailFile ||
                (course?.thumbnail && course.thumbnail !== "no-photo.jpg") ? (
                  <div className="relative w-full h-48">
                    <Image width={1000} height={1000}
                      src={
                        thumbnailFile
                          ? URL.createObjectURL(thumbnailFile)
                          : course.thumbnail
                      }
                      alt="course thumbnail"
                      className="w-full h-full object-cover rounded-md"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition rounded-md">
                      <span className="text-white font-bold">Change Image</span>
                    </div>
                  </div>
                ) : (
                  <>
                    <Upload className="w-12 h-12 text-gray-400 mb-4" />
                    <span className="font-bold">Select Course Image</span>
                  </>
                )}
              </label>
            </div>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 border border-black py-4 font-bold rounded-xl"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 bg-black text-white py-4 font-bold rounded-xl"
              >
                Next: Curriculum
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: CURRICULUM */}
        {step === 3 && (
          <div className="space-y-6 animate-in slide-in-from-right duration-500">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Play className="w-6 h-6" /> Curriculum
            </h2>
            <div className="space-y-3">
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                Live Curriculum
              </p>
              {course?.lessons?.length > 0 ? (
                course.lessons.map((lesson, i) => (
                  <div
                    key={lesson._id}
                    className="flex justify-between items-center p-4 bg-gray-50 border border-gray-200 rounded-xl group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-6 h-6 bg-green-100 text-green-700 rounded-full flex items-center justify-center text-[10px] font-bold">
                        <Check className="w-3 h-3" />
                      </div>
                      <span className="font-bold text-gray-700">
                        {i + 1}. {lesson.title}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm("Delete permanently?"))
                          deleteLessonMutation.mutate(lesson._id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-600 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-sm italic text-gray-400">
                  No lessons uploaded yet.
                </p>
              )}
            </div>

            {newLessons.length > 0 && (
              <div className="space-y-3 mt-8">
                <p className="text-xs font-bold text-[#a435f0] uppercase tracking-widest">
                  New Lessons to Upload
                </p>
                {newLessons.map((lesson, index) => (
                  <div
                    key={index}
                    className="border border-[#a435f0]/20 rounded-xl bg-white shadow-sm overflow-hidden"
                  >
                    <div
                      className="flex justify-between p-4 cursor-pointer hover:bg-gray-50 transition"
                      onClick={() =>
                        setActiveIndex(activeIndex === index ? null : index)
                      }
                    >
                      <div className="flex items-center gap-3 font-bold">
                        <div className="w-6 h-6 bg-[#a435f0] text-white rounded-full flex items-center justify-center text-[10px]">
                          {index + 1}
                        </div>
                        <span className="text-[#101828]">{lesson.title}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        {activeIndex === index ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setNewLessons(
                              newLessons.filter((_, i) => i !== index),
                            );
                          }}
                          className="text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    {activeIndex === index && (
                      <div className="p-4 bg-gray-50 border-t">
                        <video
                          src={lesson.preview}
                          controls
                          className="w-full h-44 bg-black rounded-lg"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="mt-10 p-6 border-2 border-black bg-gray-50 rounded-2xl space-y-4 shadow-sm">
              <input
                value={currentLessonTitle}
                onChange={(e) => setCurrentLessonTitle(e.target.value)}
                placeholder="New Lesson Title"
                className="w-full p-3 border border-gray-300 outline-none focus:border-black rounded-xl"
              />
              <div className="border-2 border-dashed border-gray-300 p-4 text-center bg-white rounded-xl relative">
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  id="lesson-edit-upload"
                  onChange={(e) => setCurrentVideoFile(e.target.files[0])}
                />
                <label
                  htmlFor="lesson-edit-upload"
                  className="cursor-pointer flex flex-col items-center"
                >
                  {currentVideoFile ? (
                    <div className="w-full">
                      <video
                        src={URL.createObjectURL(currentVideoFile)}
                        className="w-full h-32 bg-black rounded-lg mb-2"
                      />
                      <p className="text-xs font-bold text-blue-600">
                        {currentVideoFile.name}
                      </p>
                    </div>
                  ) : (
                    <>
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm font-bold">Select Video</span>
                    </>
                  )}
                </label>
              </div>
              <button
                type="button"
                onClick={addLessonToQueue}
                className="w-full py-3 bg-white border border-black font-bold rounded-xl hover:bg-gray-100 transition shadow-sm"
              >
                + Queue Lesson
              </button>
            </div>

            <div className="flex gap-4 pt-6 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 border border-black py-4 rounded-xl font-bold"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="flex-1 bg-[#a435f0] text-white py-4 rounded-xl font-bold shadow-xl hover:bg-[#8710d8]"
              >
                {updateMutation.isPending
                  ? "Applying Changes..."
                  : "Save All Changes"}
              </button>
            </div>
          </div>
        )}
      </form>
    </div>
  );
}
