"use client";
import Link from "next/link";
import Image from "next/image";
import { 
  GraduationCap, 
  BookOpen, 
  Sparkles, 
  ArrowRight,
  Trophy,
  Target,
  Zap
} from "lucide-react";

export default function PatternsPage() {
  const classes = [
    {
      id: "11th",
      title: "Class 11th",
      description: "Foundation concepts and patterns for JEE/CET preparation",
      subjects: ["Physics", "Chemistry", "Mathematics"],
      icon: <BookOpen className="w-12 h-12" />,
      color: "from-blue-500 to-cyan-500",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200",
      hoverShadow: "hover:shadow-blue-200"
    },
    {
      id: "12th",
      title: "Class 12th",
      description: "Advanced patterns and problem-solving techniques",
      subjects: ["Physics", "Chemistry", "Mathematics"],
      icon: <GraduationCap className="w-12 h-12" />,
      color: "from-purple-500 to-pink-500",
      bgColor: "bg-purple-50",
      borderColor: "border-purple-200",
      hoverShadow: "hover:shadow-purple-200"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50 shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/profile" className="flex items-center gap-3">
            <div className="w-12 h-12 flex items-center justify-center">
              <Image 
                src="/logo.svg" 
                alt="PatternPrep Logo" 
                width={48} 
                height={48}
                className="object-contain"
              />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                PatternPrep
              </h1>
              <p className="text-xs text-gray-500 flex items-center gap-1">
                <Trophy className="w-3 h-3" />
                Learn Patterns - JEE/CET Preparation
              </p>
            </div>
          </Link>

          <Link
            href="/profile"
            className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 transition-colors"
          >
            <ArrowRight className="w-4 h-4 rotate-180" />
            Back to Dashboard
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 bg-orange-100 border border-orange-200 rounded-full px-4 py-2 mb-6">
            <Sparkles className="w-4 h-4 text-orange-600" />
            <span className="text-sm font-medium text-orange-700">
              Master High-Yield Patterns
            </span>
          </div>

          <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
            <span className="text-gray-900">Learn </span>
            <span className="bg-gradient-to-br from-orange-600 to-red-600 bg-clip-text text-transparent">
              Chapter Patterns
            </span>
          </h1>

          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            Discover repeating patterns, shortcuts, and problem-solving strategies for every chapter. 
            Choose your class to get started!
          </p>
        </div>

        {/* Class Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {classes.map((classInfo) => (
            <Link
              key={classInfo.id}
              href={`/patterns/${classInfo.id}`}
              className={`group bg-white rounded-3xl shadow-xl border-2 ${classInfo.borderColor} p-8 hover:shadow-2xl ${classInfo.hoverShadow} transition-all duration-300 transform hover:-translate-y-2`}
            >
              <div className="space-y-6">
                {/* Icon Header */}
                <div className="flex items-center justify-between">
                  <div className={`w-20 h-20 bg-gradient-to-br ${classInfo.color} rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:scale-110 transition-transform`}>
                    {classInfo.icon}
                  </div>
                  <div className={`${classInfo.bgColor} px-4 py-2 rounded-full border ${classInfo.borderColor}`}>
                    <span className="font-bold text-gray-700">{classInfo.subjects.length} Subjects</span>
                  </div>
                </div>

                {/* Title & Description */}
                <div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {classInfo.title}
                  </h2>
                  <p className="text-gray-600 text-lg leading-relaxed">
                    {classInfo.description}
                  </p>
                </div>

                {/* Subjects List */}
                <div className="space-y-2">
                  <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide">
                    Subjects Covered:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {classInfo.subjects.map((subject) => (
                      <span
                        key={subject}
                        className={`${classInfo.bgColor} px-3 py-1 rounded-lg border ${classInfo.borderColor} text-sm font-medium text-gray-700`}
                      >
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className={`flex items-center justify-between pt-4 border-t-2 ${classInfo.borderColor}`}>
                  <span className="text-gray-700 font-semibold">Explore Chapters</span>
                  <div className={`w-10 h-10 bg-gradient-to-br ${classInfo.color} rounded-xl flex items-center justify-center text-white shadow-md group-hover:shadow-lg group-hover:scale-110 transition-all`}>
                    <ArrowRight className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Features Section */}
        <div className="bg-white rounded-3xl shadow-xl border border-blue-100 p-8 md:p-12">
          <h3 className="text-2xl font-bold text-gray-800 mb-8 text-center">
            What You'll Learn
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-800">Pattern Recognition</h4>
              <p className="text-gray-600">
                Identify recurring question types and apply proven solving techniques
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                <Zap className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-800">Quick Shortcuts</h4>
              <p className="text-gray-600">
                Learn time-saving formulas and tricks used by top scorers
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <h4 className="text-xl font-bold text-gray-800">Exam Strategy</h4>
              <p className="text-gray-600">
                Master chapter-wise strategies to maximize your exam score
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white/80 border-t border-blue-200/50 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-gray-600 text-sm">
          <p>© 2024 PatternPrep. Empowering JEE/CET aspirants with pattern-based learning.</p>
        </div>
      </div>
    </div>
  );
}
