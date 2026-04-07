'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef } from 'react';
import { 
  Book, 
  ArrowRight, 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  X, 
  User, 
  ChevronDown, 
  LibraryBig
} from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSticky, setIsSticky] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  
  const dropdownRef = useRef(null);

 // 1. Check if token exists when the navbar loads
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsLoggedIn(true);
    }
  }, []);

  // 2. Handle scroll for the sticky design effect
  useEffect(() => {
    const handleScroll = () => setIsSticky(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 3. Close profile dropdown when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setIsProfileOpen(false);
    setIsMobileMenuOpen(false);
    router.push('/login');
  };

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 top-0 bg-white ${isSticky ? "shadow-lg py-2" : "shadow-none py-4 border-b border-gray-100"}`}>
      <div className="container mx-auto px-4 lg:px-8 flex justify-between items-center h-15">
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 text-[#7F56D9] z-50">
          <LibraryBig  size={32} strokeWidth={2.5} />
          <span className="text-2xl font-black">Coursely</span>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden lg:flex items-center gap-8 font-bold text-sm uppercase tracking-wide text-gray-800">
          <Link href="/" className="hover:text-[#7F56D9] transition-colors">Home</Link>
          <Link href="/about" className="hover:text-[#7F56D9] transition-colors">About</Link>
          <Link href="/courses" className="hover:text-[#7F56D9] transition-colors">Courses</Link>
          
          {/* Divider */}
          <div className="h-6 w-px bg-gray-300 mx-2"></div>

          {/* Authentication Conditional Rendering */}
          {isLoggedIn ? (
            <div className="relative" ref={dropdownRef}>
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 focus:outline-none group"
              >
                <div className="w-12 h-12 rounded-full bg-[#F4EBFF] text-[#7F56D9] flex items-center justify-center border-2 border-transparent group-hover:border-[#7F56D9] transition-all">
                  <User size={20} />
                </div>
                <ChevronDown size={16} className={`text-gray-400 transition-transform duration-300 ${isProfileOpen ? "rotate-180" : ""}`} />
              </button>

              {/* Avatar Dropdown */}
              {isProfileOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 flex flex-col overflow-hidden origin-top-right animate-in fade-in zoom-in-95 duration-200">
                  <div className="px-5 py-3 border-b border-gray-50 mb-2">
                    <p className="text-xs text-gray-400 font-bold tracking-widest uppercase">My Account</p>
                  </div>
                  <Link 
                    href="/dashboard" 
                    onClick={() => setIsProfileOpen(false)}
                    className="px-5 py-3 text-sm font-bold text-gray-700 hover:text-[#7F56D9] hover:bg-[#F4EBFF] flex items-center gap-3 transition-colors"
                  >
                    <LayoutDashboard size={18} /> Dashboard
                  </Link>
                  <button 
                    onClick={handleLogout}
                    className="w-full text-left px-5 py-3 text-sm font-bold text-red-500 hover:text-red-700 hover:bg-red-50 flex items-center gap-3 transition-colors mt-1"
                  >
                    <LogOut size={18} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/register" className="bg-[#7F56D9] text-white px-8 py-4 flex items-center gap-2 hover:bg-[#6941C6] transition-all transform hover:-translate-y-1 shadow-md hover:shadow-xl">
              Join Now <ArrowRight size={18} />
            </Link>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden text-gray-800 p-2 z-50 focus:outline-none"
        >
          {isMobileMenuOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Menu Dropdown */}
      <div 
        className={`lg:hidden absolute top-[100%] left-0 w-full bg-white border-t border-gray-100 shadow-2xl transition-all duration-300 origin-top overflow-hidden ${
          isMobileMenuOpen ? "max-h-[500px] opacity-100" : "max-h-0 opacity-0"
        }`}
      >
        <div className="flex flex-col p-6 gap-4 font-bold uppercase tracking-wide text-sm">
          <Link href="/" onClick={() => setIsMobileMenuOpen(false)} className="p-3 text-gray-800 hover:text-[#7F56D9] hover:bg-gray-50 rounded-xl transition-colors">Home</Link>
          <Link href="/about" onClick={() => setIsMobileMenuOpen(false)} className="p-3 text-gray-800 hover:text-[#7F56D9] hover:bg-gray-50 rounded-xl transition-colors">About</Link>
          <Link href="/courses" onClick={() => setIsMobileMenuOpen(false)} className="p-3 text-gray-800 hover:text-[#7F56D9] hover:bg-gray-50 rounded-xl transition-colors">Courses</Link>
          
          <div className="h-px w-full bg-gray-100 my-2"></div>
          
          {isLoggedIn ? (
            <>
              <Link href="/dashboard" onClick={() => setIsMobileMenuOpen(false)} className="p-3 flex items-center gap-3 text-[#7F56D9] bg-[#F4EBFF] rounded-xl transition-colors">
                <LayoutDashboard size={18} /> Dashboard
              </Link>
              <button onClick={handleLogout} className="p-3 flex items-center gap-3 text-red-500 hover:bg-red-50 rounded-xl text-left transition-colors">
                <LogOut size={18} /> Sign Out
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setIsMobileMenuOpen(false)} className="w-full bg-[#7F56D9] text-white p-4 rounded-xl flex justify-center items-center gap-2 hover:bg-[#6941C6] transition-colors mt-2">
              Join Now <ArrowRight size={18} />
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}