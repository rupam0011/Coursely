import React from 'react'
import { 
  Book, GraduationCap, Globe, Home, BookOpen, 
  ArrowRight, Star, Clock, Users, Facebook, 
  Twitter, Instagram, Mail, MapPin, Phone,
  ChevronLeft, ChevronRight, Quote
} from "lucide-react";

const Services = () => {
  return (
   <section className="py-24 container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: <GraduationCap size={48} />, title: "Skilled Instructors" },
            { icon: <Globe size={48} />, title: "Online Classes" },
            { icon: <Home size={48} />, title: "Home Projects" },
            { icon: <BookOpen size={48} />, title: "Book Library" },
          ].map((item, idx) => (
            <div 
              key={idx} 
              className="bg-[#F0FBFC] p-10 text-center hover:bg-[#7F56D9] group cursor-pointer transition-all duration-500 hover:-translate-y-2 shadow-sm hover:shadow-2xl"
            >
              <div className="text-[#7F56D9] group-hover:text-white flex justify-center mb-6 transition-colors duration-500">
                {item.icon}
              </div>
              <h5 className="text-xl font-black mb-4 group-hover:text-white transition-colors duration-500">{item.title}</h5>
              <p className="text-gray-500 group-hover:text-white/80 transition-colors duration-500 text-sm leading-relaxed">Diam elitr kasd sed at elitr sed ipsum justo dolor sed clita amet diam</p>
            </div>
          ))}
        </div>
      </section>
  )
}

export default Services
