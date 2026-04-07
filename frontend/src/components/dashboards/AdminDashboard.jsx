"use client";

import React, { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import {
  LayoutDashboard,
  Layers,
  Users,
  ShieldCheck,
  Plus,
  Trash2,
  Edit3,
  Image as ImageIcon,
  UploadCloud,
  DollarSign,
  BookOpen,
  Link as LinkIcon,
  X,
  Search,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../../lib/axios";
import { ENDPOINTS } from "../../lib/endpoints";
import Image from "next/image";

export default function AdminDashboard() {
  const queryClient = useQueryClient();
  const [activeView, setActiveView] = useState("home"); // home, categories, users

  // Image Upload States
  const [imageMode, setImageMode] = useState("file");
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  // Edit State
  const [editingCategory, setEditingCategory] = useState(null);

  // Search State for Users
  const [userSearch, setUserSearch] = useState("");

  const { register, handleSubmit, reset } = useForm();

  // --- QUERIES ---
  const { data: statsData, isLoading: statsLoading } = useQuery({
    queryKey: ["adminDashboard"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.dashboard.admin);
      return response.data;
    },
  });

  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ["adminCategories"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.categories.getAll);
      return response.data.data;
    },
  });

  // Fetch Users (NEW)
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ["adminUsers"],
    queryFn: async () => {
      const response = await api.get(ENDPOINTS.users.getAll); // <-- Updated
      return response.data.data;
    },
  });

  // --- MUTATIONS (Categories) ---
  const createCategoryMutation = useMutation({
    mutationFn: async (data) => {
      const formData = new FormData();
      formData.append("name", data.name);
      if (data.specializations)
        formData.append("specializations", data.specializations);

      if (imageMode === "file" && imageFile) {
        formData.append("image", imageFile);
      } else if (imageMode === "link" && imageUrl) {
        formData.append("imageUrl", imageUrl);
      }

      return await api.post(ENDPOINTS.categories.create, formData);
    },
    onSuccess: () => {
      toast.success("Category created successfully!");
      queryClient.invalidateQueries(["adminCategories"]);
      cancelEdit();
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to create category"),
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async (data) => {
      const formData = new FormData();
      formData.append("name", data.name);
      if (data.specializations)
        formData.append("specializations", data.specializations);

      if (imageMode === "file" && imageFile) {
        formData.append("image", imageFile);
      } else if (
        imageMode === "link" &&
        imageUrl &&
        imageUrl !== editingCategory.image
      ) {
        formData.append("imageUrl", imageUrl);
      }

      return await api.put(
        `${ENDPOINTS.categories.getAll}/${editingCategory._id}`,
        formData,
      );
    },
    onSuccess: () => {
      toast.success("Category updated successfully!");
      queryClient.invalidateQueries(["adminCategories"]);
      cancelEdit();
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to update category"),
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id) => {
      return await api.delete(`${ENDPOINTS.categories.getAll}/${id}`);
    },
    onSuccess: () => {
      toast.success("Category deleted");
      queryClient.invalidateQueries(["adminCategories"]);
    },
    onError: () => toast.error("Failed to delete category"),
  });

  // --- MUTATIONS (Users) NEW ---
  const updateUserRoleMutation = useMutation({
    mutationFn: async ({ userId, role }) => {
      // Assumes you create a route: PUT /api/users/:id/role
      return await api.put(ENDPOINTS.users.updateRole(userId), { role });
    },
    onSuccess: () => {
      toast.success("User role updated successfully!");
      queryClient.invalidateQueries(["adminUsers"]);
    },
    onError: (error) =>
      toast.error(error.response?.data?.message || "Failed to update role"),
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (userId) => {
      // Assumes you create a route: DELETE /api/users/:id
      return await api.delete(ENDPOINTS.users.delete(userId));
    },
    onSuccess: () => {
      toast.success("User removed successfully.");
      queryClient.invalidateQueries(["adminUsers"]);
    },
    onError: () => toast.error("Failed to delete user"),
  });

  // --- HANDLERS ---
  const onSubmitCategory = (data) => {
    if (editingCategory) {
      updateCategoryMutation.mutate(data);
    } else {
      if (imageMode === "file" && !imageFile)
        return toast.error("Please upload an image file");
      if (imageMode === "link" && !imageUrl)
        return toast.error("Please provide an image link");
      createCategoryMutation.mutate(data);
    }
  };

  const handleEditClick = (category) => {
    setEditingCategory(category);
    reset({
      name: category.name,
      specializations: category.specializations?.join(", ") || "",
    });
    setImageMode("link");
    setImageUrl(category.image || "");
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingCategory(null);
    reset({ name: "", specializations: "" });
    setImageFile(null);
    setImageUrl("");
    setImageMode("file");
  };

  const handleDeleteCategory = (id, name) => {
    if (
      window.confirm(`Are you sure you want to delete the "${name}" category?`)
    ) {
      deleteCategoryMutation.mutate(id);
    }
  };

  const handleDeleteUser = (id, name) => {
    if (
      window.confirm(
        `Are you sure you want to completely delete "${name}"? This cannot be undone.`,
      )
    ) {
      deleteUserMutation.mutate(id);
    }
  };

  // Filter users based on search
  const filteredUsers = usersData?.filter(
    (user) =>
      user.name.toLowerCase().includes(userSearch.toLowerCase()) ||
      user.email.toLowerCase().includes(userSearch.toLowerCase()),
  );

  const isLoading = statsLoading || categoriesLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FE]">
        <div className="animate-pulse text-[#101828] font-black text-2xl">
          Loading Admin Hub...
        </div>
      </div>
    );
  }

  return (
    <div className="  bg-[#F8F9FE] font-sans ">
      <div className="container min-h-screen flex mx-auto">
        {/* SIDEBAR */}
        <aside className="w-72 bg-[#101828] m-4 rounded-[32px] flex flex-col p-8 text-white shadow-2xl">
          <div className="mb-12 flex items-center gap-3">
            <div className="w-10 h-10 bg-[#7F56D9] rounded-xl flex items-center justify-center shadow-lg shadow-[#7F56D9]/50">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black tracking-tight text-white">
              Admin Pro
            </span>
          </div>

          <nav className="flex flex-col gap-3 flex-1">
            <button
              onClick={() => setActiveView("home")}
              className={`flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${
                activeView === "home"
                  ? "bg-[#7F56D9] text-white shadow-lg"
                  : "text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <LayoutDashboard className="w-5 h-5" /> Overview
            </button>

            <button
              onClick={() => setActiveView("categories")}
              className={`flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${
                activeView === "categories"
                  ? "bg-[#7F56D9] text-white shadow-lg"
                  : "text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Layers className="w-5 h-5" /> Categories
            </button>

            <button
              onClick={() => setActiveView("users")}
              className={`flex items-center gap-3 p-4 rounded-2xl font-bold transition-all ${
                activeView === "users"
                  ? "bg-[#7F56D9] text-white shadow-lg"
                  : "text-gray-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Users className="w-5 h-5" /> Users & Roles
            </button>
          </nav>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-10 overflow-y-auto">
          {/* VIEW: HOME (OVERVIEW) */}
          {activeView === "home" && (
            <div className="animate-in fade-in duration-500">
              <header className="mb-10">
                <p className="text-[#7F56D9] font-bold uppercase tracking-widest text-xs mb-1">
                  Platform Control
                </p>
                <h1 className="text-4xl font-black text-[#101828]">
                  Master Dashboard
                </h1>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#E6F4F1] rounded-2xl flex items-center justify-center text-[#039855]">
                    <Users className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                      Total Users
                    </p>
                    <h5 className="text-3xl font-black text-[#101828]">
                      {statsData?.data?.totalUsers || 0}
                    </h5>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#F4EBFF] rounded-2xl flex items-center justify-center text-[#7F56D9]">
                    <BookOpen className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                      Active Courses
                    </p>
                    <h5 className="text-3xl font-black text-[#101828]">
                      {statsData?.data?.totalCourses || 0}
                    </h5>
                  </div>
                </div>
                <div className="bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 flex items-center gap-6">
                  <div className="w-16 h-16 bg-[#FEF3F2] rounded-2xl flex items-center justify-center text-[#F04438]">
                    <DollarSign className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">
                      Platform Revenue
                    </p>
                    <h5 className="text-3xl font-black text-[#101828]">
                      ₹{statsData?.data?.totalRevenue || 0}
                    </h5>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: CATEGORIES MANAGEMENT */}
          {activeView === "categories" && (
            <div className="animate-in slide-in-from-bottom duration-500">
              <header className="mb-10">
                <h1 className="text-4xl font-black text-[#101828]">
                  Manage Categories
                </h1>
                <p className="text-gray-500 font-medium mt-2">
                  Create, edit, and organize the subjects displayed on the
                  landing page.
                </p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* CREATE / EDIT CATEGORY FORM */}
                <div className="lg:col-span-1">
                  <form
                    onSubmit={handleSubmit(onSubmitCategory)}
                    className={`bg-white p-8 rounded-[32px] shadow-sm border border-gray-100 sticky top-10 ${editingCategory ? "ring-2 ring-[#7F56D9] ring-offset-4" : ""}`}
                  >
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="font-bold text-xl text-[#101828] flex items-center gap-2">
                        {editingCategory ? (
                          <>
                            <Edit3 className="w-5 h-5 text-[#7F56D9]" /> Edit
                            Category
                          </>
                        ) : (
                          <>
                            <Plus className="w-5 h-5 text-[#7F56D9]" /> New
                            Category
                          </>
                        )}
                      </h3>

                      {editingCategory && (
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="text-gray-400 hover:text-red-500 p-1"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Category Name
                        </label>
                        <input
                          {...register("name", { required: true })}
                          placeholder="e.g. IT & Software"
                          className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">
                          Specializations
                        </label>
                        <textarea
                          {...register("specializations")}
                          placeholder="e.g. AWS, Cloud Computing, Cybersecurity"
                          rows="3"
                          className="w-full p-4 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] transition-colors resize-none"
                        />
                        <p className="text-xs text-gray-400 mt-2">
                          Separate with commas. These populate the teacher&apos;s
                          dropdown.
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <label className="block text-sm font-bold text-gray-700">
                            Cover Image
                          </label>
                          <div className="flex bg-gray-100 rounded-lg p-1">
                            <button
                              type="button"
                              onClick={() => setImageMode("file")}
                              className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${imageMode === "file" ? "bg-white shadow text-[#7F56D9]" : "text-gray-500"}`}
                            >
                              Upload
                            </button>
                            <button
                              type="button"
                              onClick={() => setImageMode("link")}
                              className={`px-3 py-1 text-xs font-bold rounded-md transition-colors ${imageMode === "link" ? "bg-white shadow text-[#7F56D9]" : "text-gray-500"}`}
                            >
                              Link
                            </button>
                          </div>
                        </div>

                        {imageMode === "file" ? (
                          <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-[#7F56D9] transition-colors cursor-pointer relative bg-gray-50">
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => setImageFile(e.target.files[0])}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                            {imageFile ? (
                              <div className="text-[#039855] font-bold text-sm flex flex-col items-center">
                                <ImageIcon className="w-8 h-8 mb-2" />
                                {imageFile.name}
                              </div>
                            ) : (
                              <div className="text-gray-400 font-bold text-sm flex flex-col items-center">
                                <UploadCloud className="w-8 h-8 mb-2" />
                                {editingCategory
                                  ? "Upload new image to replace"
                                  : "Click to upload image"}
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="relative">
                            <LinkIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                            <input
                              type="url"
                              value={imageUrl}
                              onChange={(e) => setImageUrl(e.target.value)}
                              placeholder="https://example.com/image.jpg"
                              className="w-full p-4 pl-12 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:border-[#7F56D9] transition-colors"
                            />
                          </div>
                        )}
                      </div>

                      <button
                        type="submit"
                        disabled={
                          createCategoryMutation.isPending ||
                          updateCategoryMutation.isPending
                        }
                        className="w-full bg-[#101828] text-white py-4 rounded-xl font-bold hover:bg-[#7F56D9] transition-colors shadow-lg"
                      >
                        {editingCategory
                          ? updateCategoryMutation.isPending
                            ? "Updating..."
                            : "Update Category"
                          : createCategoryMutation.isPending
                            ? "Saving..."
                            : "Save Category"}
                      </button>
                    </div>
                  </form>
                </div>

                {/* LIST OF EXISTING CATEGORIES */}
                <div className="lg:col-span-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {categoriesData?.length > 0 ? (
                      categoriesData.map((category) => (
                        <div
                          key={category._id}
                          className="bg-white rounded-[24px] shadow-sm border border-gray-100 overflow-hidden group"
                        >
                          <div className="h-40 w-full relative overflow-hidden bg-gray-100">
                            <Image width={1000} height={1000}
                              src={category.image}
                              alt={category.name}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                            <h4 className="absolute bottom-4 left-4 text-white font-black text-xl">
                              {category.name}
                            </h4>
                          </div>
                          <div className="p-4 flex flex-col gap-2 bg-white">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">
                                {category.specializations?.length || 0}{" "}
                                Specializations
                              </span>
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleEditClick(category)}
                                  className="p-2 text-gray-400 hover:text-[#7F56D9] hover:bg-[#F4EBFF] rounded-lg transition-colors"
                                >
                                  <Edit3 className="w-5 h-5" />
                                </button>
                                <button
                                  onClick={() =>
                                    handleDeleteCategory(
                                      category._id,
                                      category.name,
                                    )
                                  }
                                  disabled={deleteCategoryMutation.isPending}
                                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </div>
                            </div>
                            {category.specializations?.length > 0 && (
                              <p className="text-xs text-gray-400 truncate">
                                {category.specializations.join(", ")}
                              </p>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 bg-gray-50 rounded-[24px] p-10 text-center border border-dashed border-gray-200">
                        <Layers className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                        <h4 className="font-bold text-gray-500">
                          No categories found.
                        </h4>
                        <p className="text-sm text-gray-400">
                          Create your first category using the form.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* VIEW: USERS MANAGEMENT (NEW) */}
          {activeView === "users" && (
            <div className="animate-in slide-in-from-bottom duration-500">
              <header className="mb-10 flex flex-col md:flex-row md:justify-between md:items-end gap-4">
                <div>
                  <h1 className="text-4xl font-black text-[#101828]">
                    User Management
                  </h1>
                  <p className="text-gray-500 font-medium mt-2">
                    Manage roles, check verification status, and control
                    accounts.
                  </p>
                </div>
                <div className="relative w-full md:w-72">
                  <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-[#7F56D9] shadow-sm transition-colors"
                  />
                </div>
              </header>

              <div className="bg-white rounded-[32px] shadow-sm border border-gray-100 overflow-hidden">
                {usersLoading ? (
                  <div className="p-20 text-center text-gray-400 font-bold animate-pulse">
                    Loading User Data...
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[800px]">
                      <thead>
                        <tr className="bg-gray-50 border-b border-gray-100">
                          <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-widest">
                            User Details
                          </th>
                          <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-widest">
                            Status
                          </th>
                          <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-widest">
                            Role
                          </th>
                          <th className="p-6 font-bold text-gray-500 text-xs uppercase tracking-widest text-right">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {filteredUsers?.length > 0 ? (
                          filteredUsers.map((user) => (
                            <tr
                              key={user._id}
                              className="hover:bg-gray-50/50 transition-colors"
                            >
                              {/* User Info */}
                              <td className="p-6">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-full bg-[#101828] text-white flex items-center justify-center font-bold text-sm">
                                    {user.name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <p className="font-bold text-[#101828]">
                                      {user.name}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                      {user.email}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              {/* Verification Status */}
                              <td className="p-6">
                                {user.isVerified ? (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs font-bold">
                                    <CheckCircle2 className="w-3.5 h-3.5" />{" "}
                                    Verified
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-100 text-orange-700 text-xs font-bold">
                                    <AlertCircle className="w-3.5 h-3.5" />{" "}
                                    Pending
                                  </span>
                                )}
                              </td>

                              {/* Role Selector */}
                              <td className="p-6">
                                <select
                                  value={user.role}
                                  onChange={(e) => {
                                    if (
                                      window.confirm(
                                        `Change role to ${e.target.value}?`,
                                      )
                                    ) {
                                      updateUserRoleMutation.mutate({
                                        userId: user._id,
                                        role: e.target.value,
                                      });
                                    }
                                  }}
                                  disabled={updateUserRoleMutation.isPending}
                                  className={`text-xs font-bold uppercase tracking-wider px-3 py-2 rounded-lg border outline-none cursor-pointer appearance-none ${
                                    user.role === "admin"
                                      ? "bg-[#101828] text-white border-[#101828]"
                                      : user.role === "teacher"
                                        ? "bg-[#7F56D9] text-white border-[#7F56D9]"
                                        : "bg-gray-100 text-gray-600 border-gray-200 hover:border-gray-300"
                                  }`}
                                >
                                  <option value="student">Student</option>
                                  <option value="teacher">Teacher</option>
                                  <option value="admin">Admin</option>
                                </select>
                              </td>

                              {/* Actions */}
                              <td className="p-6 text-right">
                                <button
                                  onClick={() =>
                                    handleDeleteUser(user._id, user.name)
                                  }
                                  disabled={
                                    deleteUserMutation.isPending ||
                                    user.role === "admin"
                                  } // Prevent deleting other admins
                                  className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                  title={
                                    user.role === "admin"
                                      ? "Cannot delete admin"
                                      : "Delete user"
                                  }
                                >
                                  <Trash2 className="w-5 h-5" />
                                </button>
                              </td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td
                              colSpan="4"
                              className="p-12 text-center text-gray-500 font-medium"
                            >
                              No users match your search.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
