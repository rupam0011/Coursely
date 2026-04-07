import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay, Pagination, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';

import { Quote} from "lucide-react";
import Image from "next/image";

const Testimonials = () => {
  return (
    <section className="py-24 bg-[#F0FBFC]/50 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h6 className="uppercase font-black text-[#7F56D9] tracking-widest mb-2">Testimonial</h6>
            <h1 className="text-4xl font-black text-[#181d38]">Our Students Say!</h1>
          </div>
          <Swiper
            modules={[Autoplay, Pagination]}
            spaceBetween={30}
            slidesPerView={1}
            loop={true}
            centeredSlides={true}
            autoplay={{ delay: 3000 }}
            pagination={{ clickable: true }}
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            className="pb-16"
          >
            {[1, 2, 3, 4].map((i) => (
              <SwiperSlide key={i}>
                <div className="bg-white p-8 text-center transition-all duration-500 border border-transparent hover:border-[#7F56D9] group shadow-sm hover:shadow-xl">
                  <Image width={1000} height={1000} src={`https://i.pravatar.cc/100?img=${i+20}`} className="w-20 h-20 rounded-full mx-auto mb-6 p-1 border-2 border-[#7F56D9]" alt="Student" />
                  <h5 className="font-black text-lg text-[#181d38]">Student Name</h5>
                  <p className="text-[#7F56D9] font-bold text-sm mb-4">Course Graduate</p>
                  <div className="bg-[#F0FBFC] p-6 relative rounded-lg">
                    <Quote className="absolute top-2 left-2 text-[#7F56D9]/10 w-10 h-10" />
                    <p className="text-gray-500 text-sm leading-relaxed italic">
                      &quot;Tempor erat elitr rebum at clita. Diam dolor diam ipsum sit diam amet diam et eos. Clita erat ipsum et lorem et sit.&quot;
                    </p>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </section>
  )
}

export default Testimonials
