import React from 'react'
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay, Pagination, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import Image from "next/image";

const Hero = () => {
  return (
    <section className="relative overflow-hidden">
        <Swiper
          modules={[Navigation, Autoplay, Pagination, EffectFade]}
          effect={'fade'}
          navigation
          pagination={{ clickable: true }}
          autoplay={{ delay: 5000 }}
          loop={true}
          className="h-[600px] lg:h-[850px]"
        >
          <SwiperSlide className="relative">
            <div className="absolute inset-0 bg-[#181d38]/70 z-10" />
            <Image width={1000} height={1000} src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1920" className="absolute inset-0 w-full h-full object-cover" alt="Hero 1" />
            <div className="container mx-auto px-6 relative z-20 h-full flex items-center">
              <div className="max-w-2xl text-white">
                <h5 className="text-[#7F56D9] font-black uppercase tracking-widest mb-4 bg-white/10 w-fit px-4 py-1 backdrop-blur-sm">Best Online Courses</h5>
                <h1 className="text-5xl lg:text-7xl font-black mb-6 leading-tight">The Best Online Learning Platform</h1>
                <p className="text-lg mb-8 text-gray-300">Vero elitr justo clita lorem. Ipsum dolor at sed stet sit diam no. Kasd rebum ipsum et diam justo clita et kasd rebum sea sanctus eirmod elitr.</p>
                <div className="flex gap-4">
                  <button className="bg-[#7F56D9] px-10 py-4 font-bold uppercase tracking-wider hover:bg-[#6941C6] transition-all">Read More</button>
                  <button className="bg-white text-[#181d38] px-10 py-4 font-bold uppercase tracking-wider hover:bg-gray-100 transition-all">Join Now</button>
                </div>
              </div>
            </div>
          </SwiperSlide>
          <SwiperSlide className="relative">
            <div className="absolute inset-0 bg-[#181d38]/70 z-10" />
            <Image width={1000} height={1000} src="https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1920" className="absolute inset-0 w-full h-full object-cover" alt="Hero 2" />
            <div className="container mx-auto px-6 relative z-20 h-full flex items-center">
               <div className="max-w-2xl text-white">
                <h5 className="text-[#7F56D9] font-black uppercase tracking-widest mb-4 bg-white/10 w-fit px-4 py-1 backdrop-blur-sm">Expert Instruction</h5>
                <h1 className="text-5xl lg:text-7xl font-black mb-6 leading-tight">Get Educated Online From Your Home</h1>
                <p className="text-lg mb-8 text-gray-300">Start your journey today with world-class experts and flexible learning schedules.</p>
                <div className="flex gap-4">
                  <button className="bg-[#7F56D9] px-10 py-4 font-bold uppercase tracking-wider">Read More</button>
                  <button className="bg-white text-[#181d38] px-10 py-4 font-bold uppercase tracking-wider">Join Now</button>
                </div>
              </div>
            </div>
          </SwiperSlide>
        </Swiper>
      </section>
  )
}

export default Hero
