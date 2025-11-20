"use client";
import Link from "next/link";
import { Brain, Trophy, Rocket } from "lucide-react";
import { useAuth } from "@/components/Auth/AuthContext";

export default function Navbar() {
  const { user } = useAuth();   

  // Get initial letter (fallback = U)
  const initial = user?.email?.[0]?.toUpperCase() || "U";

  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* LOGO */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-linear-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Quantum Quiz
              </h1>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                JEE/CET Preparation
              </p>
            </div>
          </div>

          {/* Menu */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-gray-600 hover:text-gray-900 font-medium">Features</a>
            <a href="#subjects" className="text-gray-600 hover:text-gray-900 font-medium">Subjects</a>
            <a href="#testimonials" className="text-gray-600 hover:text-gray-900 font-medium">Success Stories</a>
            <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 font-medium">How It Works</a>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-4">

            {/* ⭐ USER SIGNED IN → SHOW INITIAL */}
            {user ? (
              <Link
                href="/profile"
                className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-lg shadow-md hover:opacity-90 transition"
                title={user.email}
              >
                {initial}
              </Link>
            ) : (
              /* ❌ NO USER → Show Sign In */
              <Link href="/login" className="text-gray-600 hover:text-gray-900 font-medium">
                Sign In
              </Link>
            )}

            {/* CTA */}
            <Link 
              href="/dashboard"
              className="bg-linear-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 
              text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 
              transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <Rocket className="w-4 h-4" />
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
