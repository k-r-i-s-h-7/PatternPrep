"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Brain, 
  Sparkles, 
  Rocket, 
  Zap, 
  Target, 
  BookOpen, 
  Clock,
  Shield,
  Play,
  ChevronRight,
  Lightbulb,
  Calculator,
  Atom,
  BookText,
  CheckCircle2,
  TrendingUp,
  Activity
} from "lucide-react";
// Assuming Navbar is in your components folder
import Navbar from "@/components/Navbar";

export default function LandingPage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: <Brain className="w-6 h-6" />,
      title: "AI-Powered Logic",
      description: "Algorithms that adapt to your exact learning curve.",
      color: "text-blue-600",
      bg: "bg-blue-50"
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "Instant Solutions",
      description: "Zero latency feedback on complex numericals.",
      color: "text-amber-600",
      bg: "bg-amber-50"
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: "Precision Analytics",
      description: "Heatmaps of your strong and weak syllabus areas.",
      color: "text-emerald-600",
      bg: "bg-emerald-50"
    }
  ];

  const subjects = [
    {
      name: "Physics",
      icon: <Atom className="w-6 h-6" />,
      topics: ["Mechanics", "Electrodynamics", "Optics"],
      accent: "blue"
    },
    {
      name: "Chemistry",
      icon: <Calculator className="w-6 h-6" />,
      topics: ["Organic", "Physical", "Inorganic"],
      accent: "purple"
    },
    {
      name: "Maths",
      icon: <BookText className="w-6 h-6" />,
      topics: ["Calculus", "Algebra", "Vectors"],
      accent: "pink"
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 selection:bg-blue-100 selection:text-blue-900 font-sans">
      <Navbar />

      {/* Decorative Background Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-blue-400 opacity-20 blur-[100px]"></div>
        <div className="absolute right-0 bottom-0 -z-10 h-[310px] w-[310px] rounded-full bg-purple-400 opacity-20 blur-[100px]"></div>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 pt-32 pb-20 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
            
            {/* Left Content */}
            <div className={`flex-1 text-center lg:text-left transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm mb-8 mx-auto lg:mx-0">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                <span className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
                  New: JEE Advanced Module
                </span>
              </div>

              <h1 className="text-5xl lg:text-7xl font-bold text-slate-900 leading-[1.1] tracking-tight mb-6">
                Master concepts <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                  faster than ever.
                </span>
              </h1>

              <p className="text-lg text-slate-600 mb-8 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                The first AI-tutor designed specifically for Indian competitive exams. 
                Generate infinite practice sets, get instant logic correction, and 
                track your velocity.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Link 
                  href="/chatbot"
                  className="group relative inline-flex h-12 items-center justify-center overflow-hidden rounded-md bg-blue-600 px-8 font-medium text-white transition-all duration-300 hover:bg-blue-700 hover:scale-[1.02] shadow-lg shadow-blue-200"
                >
                  <span className="mr-2">Start Practicing</span>
                  <Rocket className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                
                <Link 
                  href="/demo"
                  className="inline-flex h-12 items-center justify-center rounded-md border border-slate-200 bg-white px-8 font-medium text-slate-700 transition-all hover:bg-slate-50 hover:text-slate-900 shadow-sm hover:shadow-md"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Watch Demo
                </Link>
              </div>

              {/* Social Proof */}
              <div className="mt-10 pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 text-sm text-slate-500">
                <div className="flex -space-x-2">
                  {[1,2,3,4].map((i) => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-400">
                      U{i}
                    </div>
                  ))}
                </div>
                <p>Trusted by 10,000+ aspirants</p>
              </div>
            </div>

            {/* Right Visual (Abstract Interface) */}
            <div className={`flex-1 w-full max-w-[600px] perspective-1000 transition-all duration-1000 delay-200 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-10 opacity-0'}`}>
              <div className="relative bg-white rounded-2xl shadow-2xl border border-slate-200 p-6 transform rotate-y-12 hover:rotate-y-0 transition-transform duration-500">
                {/* Header of fake UI */}
                <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                    <div className="w-3 h-3 rounded-full bg-green-400"></div>
                  </div>
                  <div className="text-xs font-mono text-slate-400">pattern_prep_ai.exe</div>
                </div>
                
                {/* Content of fake UI */}
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="w-1/3 h-24 rounded-lg bg-blue-50 border border-blue-100 flex flex-col justify-center items-center p-2">
                      <TrendingUp className="w-6 h-6 text-blue-500 mb-2" />
                      <span className="text-xs text-slate-500">Physics Score</span>
                      <span className="text-lg font-bold text-slate-800">92%</span>
                    </div>
                    <div className="w-1/3 h-24 rounded-lg bg-purple-50 border border-purple-100 flex flex-col justify-center items-center p-2">
                      <Activity className="w-6 h-6 text-purple-500 mb-2" />
                      <span className="text-xs text-slate-500">Daily Streak</span>
                      <span className="text-lg font-bold text-slate-800">14 Days</span>
                    </div>
                    <div className="w-1/3 h-24 rounded-lg bg-emerald-50 border border-emerald-100 flex flex-col justify-center items-center p-2">
                      <CheckCircle2 className="w-6 h-6 text-emerald-500 mb-2" />
                      <span className="text-xs text-slate-500">Solved</span>
                      <span className="text-lg font-bold text-slate-800">850+</span>
                    </div>
                  </div>
                  
                  {/* Chat Bubble Mockup */}
                  <div className="bg-slate-50 rounded-lg p-4 text-sm font-mono text-slate-600 border border-slate-100">
                    <span className="text-blue-600">AI:</span> Based on your recent error in Rotational Mechanics, I've generated 5 targeted problems. Ready?
                  </div>
                  <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full w-2/3 bg-gradient-to-r from-blue-500 to-purple-500"></div>
                  </div>
                </div>
              </div>
              
              {/* Floating Element */}
              <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-xl shadow-xl border border-slate-100 animate-bounce-slow">
                <div className="flex items-center gap-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <div className="text-xs text-slate-500">Accuracy</div>
                    <div className="text-sm font-bold text-slate-800">+15% vs Last Week</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl mb-4 tracking-tight">
              Engineered for <span className="text-blue-600">Results</span>
            </h2>
            <p className="text-slate-600 text-lg">
              Stop wasting time on generic question banks. Our platform adapts to your specific weaknesses instantly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="group p-8 rounded-2xl bg-white border border-slate-200 hover:border-blue-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className={`w-12 h-12 ${feature.bg} rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <div className={feature.color}>{feature.icon}</div>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>

          {/* Secondary Features List */}
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4">
                <Clock className="w-8 h-8 text-slate-400" />
                <div>
                   <h4 className="font-bold text-slate-900">Time Management Drills</h4>
                   <p className="text-sm text-slate-600">Learn to solve questions under pressure.</p>
                </div>
             </div>
             <div className="p-6 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-4">
                <Shield className="w-8 h-8 text-slate-400" />
                <div>
                   <h4 className="font-bold text-slate-900">Distraction Free Mode</h4>
                   <p className="text-sm text-slate-600">Focus entirely on the problem at hand.</p>
                </div>
             </div>
          </div>
        </div>
      </section>

      {/* Subjects Section */}
      <section className="py-24 bg-slate-50 border-y border-slate-200 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-2 tracking-tight">Comprehensive Coverage</h2>
              <p className="text-slate-600">Everything you need for JEE Main, Advanced & CETs.</p>
            </div>
            <Link href="/subjects" className="text-blue-600 font-semibold flex items-center hover:gap-2 transition-all">
              View Syllabus <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {subjects.map((subject, index) => (
              <div 
                key={index}
                className="bg-white rounded-2xl p-8 border border-slate-200 hover:shadow-lg transition-all duration-300 group"
              >
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-6 
                  ${subject.accent === 'blue' ? 'bg-blue-100 text-blue-600' : 
                    subject.accent === 'purple' ? 'bg-purple-100 text-purple-600' : 
                    'bg-pink-100 text-pink-600'}`}>
                  {subject.icon}
                </div>
                
                <h3 className="text-2xl font-bold text-slate-900 mb-4">{subject.name}</h3>
                
                <ul className="space-y-3 mb-8">
                  {subject.topics.map((topic, i) => (
                    <li key={i} className="flex items-center text-slate-600 text-sm">
                      <div className={`w-1.5 h-1.5 rounded-full mr-3 
                        ${subject.accent === 'blue' ? 'bg-blue-400' : 
                          subject.accent === 'purple' ? 'bg-purple-400' : 
                          'bg-pink-400'}`}></div>
                      {topic}
                    </li>
                  ))}
                </ul>

                <button className="w-full py-3 rounded-lg border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 hover:border-slate-300 transition-colors flex items-center justify-center gap-2 group-hover:bg-slate-900 group-hover:text-white group-hover:border-slate-900">
                  <span>Start {subject.name}</span>
                  <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-slate-900 z-0">
           <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
           <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
            Ready to break your limits?
          </h2>
          <p className="text-xl text-slate-300 mb-10 max-w-2xl mx-auto font-light">
            Join the platform that is replacing traditional coaching with intelligent, data-driven preparation.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link 
              href="/profile"
              className="bg-white text-slate-900 hover:bg-blue-50 px-8 py-4 rounded-full font-bold flex items-center gap-2 transition-all duration-300 transform hover:scale-105"
            >
              Get Started for Free
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <p className="mt-6 text-sm text-slate-500">No credit card required for trial.</p>
        </div>
      </section>

      {/* Simplified Footer */}
      <footer className="bg-white border-t border-slate-200 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-6 h-6 text-blue-600" />
                <span className="font-bold text-xl text-slate-900">PatternPrep</span>
              </div>
              <p className="text-slate-500 text-sm leading-relaxed">
                Smart preparation for India's toughest engineering exams.
              </p>
            </div>
            
            {[
              { title: "Product", links: ["Features", "Pricing", "Testimonials"] },
              { title: "Resources", links: ["JEE Guide", "CET Guide", "Blog"] },
              { title: "Legal", links: ["Privacy", "Terms", "Cookie Policy"] },
            ].map((col, idx) => (
              <div key={idx}>
                <h4 className="font-semibold text-slate-900 mb-4">{col.title}</h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-slate-500 hover:text-blue-600 text-sm transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-400">
            <p>© 2024 PatternPrep Inc.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
               {/* Social placeholders */}
               <div className="w-5 h-5 bg-slate-200 rounded-full"></div>
               <div className="w-5 h-5 bg-slate-200 rounded-full"></div>
               <div className="w-5 h-5 bg-slate-200 rounded-full"></div>
            </div>
          </div>
        </div>
      </footer>

      {/* Helper for the ArrowRight Icon used in CTA */}
      <style jsx global>{`
        .perspective-1000 {
          perspective: 1000px;
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 3s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}

// Simple Arrow Right Icon Component for the CTA button specifically
function ArrowRight({ className }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}