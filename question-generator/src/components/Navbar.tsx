"use client";
import Link from "next/link";
import Image from "next/image";
import { Trophy, Rocket } from "lucide-react";
import { useAuth } from "@/components/Auth/AuthContext";

interface NavbarProps {
  isTransparentCentered?: boolean;
}

export default function Navbar({ isTransparentCentered = true }: NavbarProps) {
  const { user } = useAuth();   

  // Get initial letter (fallback = U)
  const initial = user?.email?.[0]?.toUpperCase() || "U";

  // Conditional classes based on the variable
  const navContainerClass = isTransparentCentered 
    ? "fixed top-4 left-1/2 -translate-x-1/2 w-[70%] max-w-7xl bg-white/65 backdrop-blur-md border border-blue-200/60 shadow-2xl rounded-2xl z-50"
    : "w-full bg-white border-b border-gray-200 shadow-sm z-50";

  const navPaddingClass = isTransparentCentered 
    ? "px-6 py-2"
    : "px-6 py-3";

  const logoSizeClass = isTransparentCentered 
    ? "w-9 h-9"
    : "w-10 h-10";

  const logoTextClass = isTransparentCentered 
    ? "text-lg"
    : "text-xl";

  const ctaButtonClass = isTransparentCentered 
    ? "px-4 py-2 rounded-lg text-sm"
    : "px-5 py-2.5 rounded-xl text-base";

  return (
    <nav className={navContainerClass}>
      <div className={navPaddingClass}>
        <div className="flex items-center justify-between">

          {/* LOGO */}
          <Link href="/" className="flex items-center gap-3">
            <div className={`flex items-center justify-center ${logoSizeClass}`}>
              <Image 
                src="/logo.svg" 
                alt="PatternPrep Logo" 
                width={isTransparentCentered ? 36 : 40}
                height={isTransparentCentered ? 36 : 40}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className={`font-bold bg-gradient-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent ${logoTextClass}`}>
                PatternPrep
              </h1>
              <p className="text-[10px] text-gray-500 flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                JEE/CET Preparation
              </p>
            </div>
          </Link>

          {/* MENU */}
          <div className="hidden md:flex items-center gap-6 text-sm">
            <a href="#features" className="text-gray-600 hover:text-gray-900 font-medium">Features</a>
            <a href="#subjects" className="text-gray-600 hover:text-gray-900 font-medium">Subjects</a>
            <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 font-medium">How It Works</a>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link href="/profile" className="text-gray-600 hover:text-gray-900 font-medium text-sm">
                  Profile
                </Link>
                <Link
                  href="/profile"
                  className="w-9 h-9 rounded-full bg-blue-600 text-white flex items-center 
                             justify-center font-bold text-base shadow-md hover:opacity-90 transition"
                  title={user.email}
                >
                  {initial}
                </Link>
              </>
            ) : (
              <Link href="/login" className="text-gray-600 hover:text-gray-900 font-medium text-sm">
                Sign In
              </Link>
            )}

            {/* CTA BUTTON */}
            <Link
              href="/profile"
              className={`bg-gradient-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 
                         text-white font-semibold flex items-center gap-2 
                         transition-all shadow-md hover:shadow-lg hover:scale-105 ${ctaButtonClass}`}
            >
              <Rocket className="w-4 h-4" />
              Dashboard
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}