"use client";
import { useEffect, useState } from "react";
import { Sparkles, Brain, Zap, Target, TrendingUp, CheckCircle } from "lucide-react";

interface PatternLoadingAnimationProps {
  chapterName: string;
  onComplete?: () => void;
}

export default function PatternLoadingAnimation({ 
  chapterName, 
  onComplete 
}: PatternLoadingAnimationProps) {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

  const steps = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: "Analyzing Chapter Patterns",
      description: "Scanning NCERT & past papers for recurring question types",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Extracting Solving Techniques",
      description: "Identifying fastest methods used by top scorers",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Mapping Common Mistakes",
      description: "Finding where 80% of students go wrong",
      color: "from-orange-500 to-red-500"
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: "Generating Smart Shortcuts",
      description: "Creating time-saving tricks for quick solving",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: <CheckCircle className="w-8 h-8" />,
      title: "Finalizing Your Pattern Guide",
      description: "Preparing personalized learning pathway",
      color: "from-indigo-500 to-blue-500"
    }
  ];

  const usps = [
    "✨ AI-curated from 10,000+ JEE/NEET questions",
    "⚡ Solve 40% faster with proven shortcuts",
    "🎯 Master patterns, not just memorization",
    "🚀 Used by top 1% scorers nationwide"
  ];

  useEffect(() => {
    const stepDuration = 1200; // 1.2s per step
    const totalDuration = steps.length * stepDuration;
    const interval = 20; // Update every 20ms for smooth animation

    const timer = setInterval(() => {
      setProgress((prev) => {
        const newProgress = prev + (100 / (totalDuration / interval));
        
        // Update current step based on progress
        const newStep = Math.floor((newProgress / 100) * steps.length);
        if (newStep !== currentStep && newStep < steps.length) {
          setCurrentStep(newStep);
        }

        if (newProgress >= 100) {
          clearInterval(timer);
          if (onComplete) {
            setTimeout(() => onComplete(), 500);
          }
          return 100;
        }
        return newProgress;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [currentStep, onComplete, steps.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        {/* Main Card */}
        <div className="bg-white rounded-3xl shadow-2xl border border-blue-100 overflow-hidden">
          {/* Header with gradient */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-8 text-white relative overflow-hidden">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute top-0 left-0 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-xl animate-blob"></div>
              <div className="absolute top-0 right-0 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-xl animate-blob animation-delay-2000"></div>
              <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-white rounded-full mix-blend-overlay filter blur-xl animate-blob animation-delay-4000"></div>
            </div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <Sparkles className="w-8 h-8 animate-pulse" />
                <h1 className="text-3xl font-bold">Generating Patterns</h1>
              </div>
              <p className="text-blue-100 text-lg">
                Crafting your personalized guide for <span className="font-bold text-white">{chapterName}</span>
              </p>
            </div>
          </div>

          {/* Progress Section */}
          <div className="p-8">
            {/* Current Step Display */}
            <div className="mb-8">
              <div className="flex items-start gap-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border-2 border-blue-200">
                <div className={`w-16 h-16 bg-gradient-to-br ${steps[currentStep]?.color} rounded-2xl flex items-center justify-center text-white shadow-lg flex-shrink-0 animate-bounce`}>
                  {steps[currentStep]?.icon}
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {steps[currentStep]?.title}
                  </h3>
                  <p className="text-gray-600">
                    {steps[currentStep]?.description}
                  </p>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-semibold text-gray-700">
                  Progress
                </span>
                <span className="text-sm font-bold text-blue-600">
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="h-3 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 transition-all duration-300 ease-out rounded-full relative"
                  style={{ width: `${progress}%` }}
                >
                  <div className="absolute inset-0 bg-white opacity-30 animate-pulse"></div>
                </div>
              </div>
            </div>

            {/* Steps Checklist */}
            <div className="mb-8 space-y-3">
              {steps.map((step, index) => {
                const isCompleted = index < currentStep;
                const isCurrent = index === currentStep;
                
                return (
                  <div
                    key={index}
                    className={`flex items-center gap-4 p-3 rounded-xl transition-all duration-300 ${
                      isCompleted
                        ? "bg-green-50 border-2 border-green-300"
                        : isCurrent
                        ? "bg-blue-50 border-2 border-blue-300 scale-105"
                        : "bg-gray-50 border-2 border-gray-200 opacity-50"
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
                        isCompleted
                          ? "bg-green-500 text-white"
                          : isCurrent
                          ? "bg-blue-500 text-white animate-pulse"
                          : "bg-gray-300 text-gray-600"
                      }`}
                    >
                      {isCompleted ? "✓" : index + 1}
                    </div>
                    <span
                      className={`font-medium ${
                        isCompleted
                          ? "text-green-700"
                          : isCurrent
                          ? "text-blue-700"
                          : "text-gray-500"
                      }`}
                    >
                      {step.title}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* USP Cards */}
            <div className="border-t-2 border-gray-200 pt-8">
              <h4 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                Why PatternPrep Patterns?
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {usps.map((usp, index) => (
                  <div
                    key={index}
                    className="bg-gradient-to-br from-yellow-50 to-orange-50 border border-yellow-200 rounded-xl p-4 flex items-center gap-3 transform hover:scale-105 transition-transform"
                  >
                    <div className="w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0">
                      {index + 1}
                    </div>
                    <p className="text-gray-700 font-medium text-sm">{usp}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Floating particles effect */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 bg-blue-400 rounded-full opacity-30 animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${5 + Math.random() * 10}s`
              }}
            />
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes blob {
          0%, 100% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
        .animation-delay-4000 {
          animation-delay: 4s;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0; }
          10% { opacity: 0.3; }
          50% { transform: translateY(-100vh) translateX(50px); opacity: 0.5; }
          90% { opacity: 0.2; }
        }
        .animate-float {
          animation: float linear infinite;
        }
      `}</style>
    </div>
  );
}
