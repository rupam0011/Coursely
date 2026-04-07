import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import QueryProvider from "../providers/QueryProvider";
import { Toaster } from 'react-hot-toast';
import Navbar from "../components/navbar/Navbar";
import Footer from "../components/footer/Footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: 'Coursely | Learn Anything, Anywhere',
  description: 'Learn anything, anywhere.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
      <QueryProvider>
          <Navbar />
          {/* Toaster controls our popup notifications */}
          <Toaster position="top-center" /> 
          
          {/* Main content area */}
          <main className="flex-grow pt-22">
            {children}
          </main>
        </QueryProvider>
        <Footer />
      </body>
    </html>
  );
}
