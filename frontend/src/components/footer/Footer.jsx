import React from 'react'
import { 
  Book, GraduationCap, Globe, Home, BookOpen, 
  ArrowRight, Star, Clock, Users, Facebook, 
  Twitter, Instagram, Mail, MapPin, Phone,
  ChevronLeft, ChevronRight, Quote
} from "lucide-react";
import Link from "next/link";


const Footer = () => {
  return (
   <footer className="bg-[#181d38] text-white pt-24">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 pb-20">
          <div className="space-y-8">
            <h4 className="text-xl font-black border-l-4 border-[#7F56D9] pl-4">Quick Links</h4>
            <ul className="space-y-4 text-gray-400 font-bold text-sm">
              <li><Link href="#" className="hover:text-[#7F56D9] hover:translate-x-2 transition-all flex items-center gap-2 uppercase tracking-tighter">About Us</Link></li>
              <li><Link href="#" className="hover:text-[#7F56D9] hover:translate-x-2 transition-all flex items-center gap-2 uppercase tracking-tighter">Contact Us</Link></li>
              <li><Link href="#" className="hover:text-[#7F56D9] hover:translate-x-2 transition-all flex items-center gap-2 uppercase tracking-tighter">Privacy Policy</Link></li>
              <li><Link href="#" className="hover:text-[#7F56D9] hover:translate-x-2 transition-all flex items-center gap-2 uppercase tracking-tighter">Terms & Condition</Link></li>
            </ul>
          </div>
          <div className="space-y-8">
            <h4 className="text-xl font-black border-l-4 border-[#7F56D9] pl-4">Contact</h4>
            <div className="space-y-6 text-gray-400 text-sm font-medium">
              <p className="flex items-center gap-4 hover:text-white transition-colors"><MapPin size={20} className="text-[#7F56D9]" /> 123 Street, New York, USA</p>
              <p className="flex items-center gap-4 hover:text-white transition-colors"><Phone size={20} className="text-[#7F56D9]" /> +012 345 67890</p>
              <p className="flex items-center gap-4 hover:text-white transition-colors"><Mail size={20} className="text-[#7F56D9]" /> info@example.com</p>
            </div>
          </div>
          <div className="space-y-8">
            <h4 className="text-xl font-black border-l-4 border-[#7F56D9] pl-4">Newsletter</h4>
            <p className="text-gray-400 text-sm font-medium">Get the latest course updates and educational resources directly in your inbox.</p>
            <div className="flex bg-white/5 p-2 rounded-lg">
              <input type="text" placeholder="Your Email" className="bg-transparent px-4 py-3 text-white w-full outline-none text-sm" />
              <button className="bg-[#7F56D9] text-white px-6 py-3 font-black uppercase text-xs rounded-md hover:bg-[#6941C6] transition-all">SignUp</button>
            </div>
          </div>
          <div className="space-y-8">
            <h4 className="text-xl font-black border-l-4 border-[#7F56D9] pl-4">Follow Us</h4>
            <div className="flex gap-3">
              <div className="flex gap-3">
              {[Facebook, Twitter, Instagram].map((Icon, i) => (
                <button key={i} className="w-12 h-12 bg-white/5 flex items-center justify-center hover:bg-[#7F56D9] hover:-translate-y-1 transition-all rounded-xl border border-white/10">
                  <Icon size={20} />
                </button>
              ))}
            </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/5 py-10 text-center text-gray-500 text-sm font-bold tracking-widest uppercase">
          &copy; {new Date().getFullYear()} LMS Pro. All Rights Reserved.
        </div>
      </footer>
  )
}

export default Footer
