// src/app/dashboard/page.jsx
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { jwtDecode } from 'jwt-decode';
import TeacherDashboard from '../../../components/dashboards/TeacherDashboard';
import StudentDashboard from '../../../components/dashboards/StudentDashboard';
import AdminDashboard from '../../../components/dashboards/AdminDashboard';


export default function UnifiedDashboardPage() {
  const router = useRouter();
  const [role, setRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');

    if (!token) {
      router.replace('/login');
      return;
    }

    try {
      // Decode the token and store the role in state
      const decodedToken = jwtDecode(token);
      
      // 1. Force it to lowercase just in case your database has "Teacher" or "TEACHER"
      const userRole = decodedToken.role?.toLowerCase(); 
      
      console.log("🚦 Traffic Cop sees role:", userRole); // <-- Helpful for debugging!
      setRole(userRole);
    } catch (error) {
      console.error('Invalid token', error);
      localStorage.removeItem('token');
      router.replace('/login');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  // 1. Show a spinner while we decode the token
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // 2. Conditionally render the correct UI based on the user's role!
  // The URL stays exactly as /dashboard
  if (role === 'teacher') {
    return <TeacherDashboard />;
  }

  if (role === 'admin') {
    return <AdminDashboard/>
  }

  // 3. Fallback to Student Dashboard for everyone else
  return <StudentDashboard />;
}