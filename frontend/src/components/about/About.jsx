import React from 'react'
import { 
  Book, GraduationCap, Globe, Home, BookOpen, 
  ArrowRight, Star, Clock, Users, Facebook, 
  Twitter, Instagram, Mail, MapPin, Phone,
  ChevronLeft, ChevronRight, Quote
} from "lucide-react";
import Link from 'next/link';
import Image from "next/image";

const About = () => {
  return (
    <section className="py-24 container mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <div className="relative group">
          <div className="absolute -inset-4 bg-[#7F56D9]/10 rounded-2xl group-hover:bg-[#7F56D9]/20 transition-all"></div>
          <Image width={1000} height={1000} src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=800" className="relative w-full h-[500px] object-cover rounded-xl shadow-2xl" alt="About" />
        </div>
        <div className="space-y-6">
          <div className="flex items-center gap-3">
            <div className="h-[3px] w-12 bg-[#7F56D9]" />
            <h6 className="uppercase font-black text-[#7F56D9] tracking-widest text-sm">About Us</h6>
          </div>
          <h1 className="text-4xl lg:text-5xl font-black text-[#181d38]">Welcome to eLEARNING</h1>
          <p className="text-gray-600 leading-loose">Tempor erat elitr rebum at clita. Diam dolor diam ipsum sit. Aliqu diam amet diam et eos. Clita erat ipsum et lorem et sit.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 pb-4">
            {["Skilled Instructors", "Online Classes", "International Certificate", "Home Projects"].map((text, i) => (
              <div key={i} className="flex items-center gap-3 font-bold text-gray-700">
                <div className="bg-[#7F56D9]/10 p-1 rounded-full">
                  <ArrowRight size={14} className="text-[#7F56D9]" />
                </div>
                {text}
              </div>
            ))}
          </div>
          <Link href="/about">
          <button className="bg-[#7F56D9] text-white px-10 py-5 font-bold uppercase tracking-wider hover:bg-[#6941C6] transition-all shadow-xl hover:shadow-[#7F56D9]/30">
          Read More
          </button>
          </Link>
        </div>
      </section>
  )
}

export default About
