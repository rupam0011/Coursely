import React from "react";
import Image from "next/image";
import { 
  Book, GraduationCap, Globe, Home, BookOpen, 
  ArrowRight, Star, Clock, Users, Facebook, 
  Twitter, Instagram, Mail, MapPin, Phone,
  ChevronLeft, ChevronRight, Quote
} from "lucide-react";

const Instructors = () => {
  return (
    <section className="py-24 bg-white container mx-auto px-6">
      <div className="text-center mb-16">
        <h6 className="uppercase font-black text-[#7F56D9] tracking-widest mb-2">
          Instructors
        </h6>
        <h1 className="text-4xl font-black text-[#181d38]">
          Expert Instructors
        </h1>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="group bg-[#F0FBFC] overflow-hidden text-center transition-all duration-500 hover:shadow-2xl"
          >
            <div className="overflow-hidden relative">
              <Image width={1000} height={1000}
                src={`https://i.pravatar.cc/400?img=${i + 10}`}
                className="w-full grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                alt="Instructor"
              />
              <div className="absolute -bottom-12 left-0 right-0 flex justify-center gap-2 transition-all duration-500 group-hover:bottom-4">
                <button className="w-10 h-10 bg-[#7F56D9] text-white flex items-center justify-center hover:bg-[#181d38] transition-colors">
                  <Facebook size={16} />
                </button>
                <button className="w-10 h-10 bg-[#7F56D9] text-white flex items-center justify-center hover:bg-[#181d38] transition-colors">
                  <Twitter size={16} />
                </button>
                <button className="w-10 h-10 bg-[#7F56D9] text-white flex items-center justify-center hover:bg-[#181d38] transition-colors">
                  <Instagram size={16} />
                </button>
              </div>
            </div>
            <div className="p-6 bg-white border-t-4 border-[#7F56D9]">
              <h5 className="font-black text-xl text-[#181d38]">
                Instructor Name
              </h5>
              <p className="text-gray-400 font-bold text-xs uppercase tracking-widest mt-1">
                Senior Mentor
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default Instructors;
