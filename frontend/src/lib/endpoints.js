// src/lib/endpoints.js

export const ENDPOINTS = {
  // Authentication
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    verifyEmail: '/auth/verify-email',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    me: '/auth/me',
  },

  // Dashboards
  dashboard: {
    student: '/dashboard/student',
    teacher: '/dashboard/teacher',
    admin: '/dashboard/admin',
  },

  // Courses
  courses: {
    getAll: '/courses',
    create: '/courses',
    // Dynamic routes use functions so you can easily pass the ID
    getById: (id) => `/courses/${id}`,
    update: (id) => `/courses/${id}`,
    delete: (id) => `/courses/${id}`,
    uploadThumbnail: (id) => `/courses/${id}/thumbnail`,
    addLesson: (id) => `/courses/${id}/lessons`,
    watch: (id) => `/courses/${id}/watch`,
    markLessonComplete: (courseId, lessonId) => `/courses/${courseId}/lessons/${lessonId}/complete`,
    getProgress: (courseId) => `/courses/${courseId}/progress`,
    updateWatchTime: (courseId) => `/courses/${courseId}/progress/time`,
  },

  categories: {
    getAll: '/categories',
    create: '/categories',
    delete: (id) => `/categories/${id}`,
  },

  // Reviews
  reviews: {
    getByCourse: (courseId) => `/courses/${courseId}/reviews`,
    addReview: (courseId) => `/courses/${courseId}/reviews`,
  },

  // Enrollments & Payments
  enrollments: {
    enrollDirect: (courseId) => `/enrollments/${courseId}`,
  },
  payments: {
    createOrder: '/payments/create-order',
    verify: '/payments/verify',
  },
  users: {
    getAll: '/users',
    updateRole: (id) => `/users/${id}/role`,
    delete: (id) => `/users/${id}`,
  }
};