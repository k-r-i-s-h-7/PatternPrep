"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Brain, 
  Trophy, 
  Sparkles, 
  Rocket, 
  Zap, 
  Target, 
  Users, 
  BookOpen, 
  BarChart3, 
  CheckCircle, 
  ArrowRight,
  Star,
  Clock,
  Shield,
  Play,
  ChevronRight,
  Award,
  Lightbulb,
  Calculator,
  Atom,
  BookText
} from "lucide-react";

export default function LandingPage() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const features = [
    {
      icon: <Brain className="w-8 h-8" />,
      title: "AI-Powered Questions",
      description: "Generate personalized questions using advanced AI tailored to your learning level and pace.",
      color: "from-blue-500 to-cyan-500"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Instant Feedback",
      description: "Get immediate explanations and step-by-step solutions for every question you attempt.",
      color: "from-purple-500 to-pink-500"
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: "Smart Analytics",
      description: "Track your progress with detailed analytics and identify areas that need improvement.",
      color: "from-green-500 to-emerald-500"
    },
    {
      icon: <BookOpen className="w-8 h-8" />,
      title: "Comprehensive Coverage",
      description: "Complete syllabus coverage for JEE Main, Advanced, and all state CET examinations.",
      color: "from-orange-500 to-red-500"
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: "Time Management",
      description: "Practice with timed tests and improve your speed and accuracy for competitive exams.",
      color: "from-indigo-500 to-blue-500"
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: "Adaptive Learning",
      description: "Our system adapts to your performance and focuses on your weak areas automatically.",
      color: "from-teal-500 to-cyan-500"
    }
  ];

  const subjects = [
    {
      name: "Physics",
      icon: <Atom className="w-6 h-6" />,
      topics: ["Mechanics", "Electrodynamics", "Modern Physics", "Thermodynamics"],
      color: "bg-red-100 text-red-600 border-red-200"
    },
    {
      name: "Chemistry",
      icon: <Calculator className="w-6 h-6" />,
      topics: ["Organic", "Inorganic", "Physical", "Coordination"],
      color: "bg-blue-100 text-blue-600 border-blue-200"
    },
    {
      name: "Mathematics",
      icon: <BookText className="w-6 h-6" />,
      topics: ["Calculus", "Algebra", "Coordinate Geometry", "Probability"],
      color: "bg-green-100 text-green-600 border-green-200"
    }
  ];

  const testimonials = [
    {
      name: "Rahul Sharma",
      exam: "JEE Advanced 2024",
      score: "AIR 247",
      text: "Quantum Quiz's AI-generated questions helped me identify my weak areas and improve my problem-solving speed significantly.",
      avatar: "RS"
    },
    {
      name: "Priya Patel",
      exam: "MHT-CET 2024",
      score: "99.8 percentile",
      text: "The instant feedback and detailed solutions made self-study so much more effective. Best platform for CET preparation!",
      avatar: "PP"
    },
    {
      name: "Arjun Kumar",
      exam: "JEE Main 2024",
      score: "98.5 percentile",
      text: "The adaptive learning feature focused exactly on what I needed. My accuracy improved from 65% to 89% in 2 months.",
      avatar: "AK"
    }
  ];

  const stats = [
    { number: "50,000+", label: "Active Students" },
    { number: "1.2M+", label: "Questions Generated" },
    { number: "94%", label: "Success Rate" },
    { number: "2.5x", label: "Faster Learning" }
  ];

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-indigo-200 to-purple-200">
      {/* Navigation */}
      <nav className="bg-white/80 backdrop-blur-sm border-b border-blue-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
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

            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Features
              </a>
              <a href="#subjects" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Subjects
              </a>
              <a href="#testimonials" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                Success Stories
              </a>
              <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 font-medium transition-colors">
                How It Works
              </a>
            </div>

            <div className="flex items-center gap-4">
              <Link 
                href="/login"
                className="text-gray-600 hover:text-gray-900 font-medium transition-colors"
              >
                Sign In
              </Link>
              <Link 
                href="/dashboard"
                className="bg-linear-to-br from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white px-6 py-2.5 rounded-xl font-bold flex items-center gap-2 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
              >
                <Rocket className="w-4 h-4" />
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
          <div className="text-center">
            <div className={`transition-all duration-1000 transform ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="inline-flex items-center gap-2 bg-blue-100 border border-blue-200 rounded-full px-4 py-2 mb-8">
                <Sparkles className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-700">
                  AI-Powered JEE/CET Preparation Platform
                </span>
              </div>

              <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                Master Competitive Exams
                <span className="bg-linear-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent block">
                  With AI Precision
                </span>
              </h1>

              <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
                Generate personalized questions, get instant feedback, and track your progress with our intelligent learning platform designed for JEE and CET aspirants.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
                <Link 
                  href="/chatbot"
                  className="bg-linear-to-br from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 text-lg"
                >
                  <Sparkles className="w-5 h-5" />
                  Try AI Chatbot Now
                  <ArrowRight className="w-5 h-5" />
                </Link>
                
                <Link 
                  href="/dashboard"
                  className="border-2 border-gray-300 hover:border-gray-400 text-gray-700 hover:text-gray-900 px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-all duration-300 hover:scale-105 text-lg"
                >
                  <Play className="w-5 h-5" />
                  View Demo
                </Link>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-2xl mx-auto">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl md:text-3xl font-bold text-gray-900 mb-1">{stat.number}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Background Elements */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
          <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob"></div>
          <div className="absolute top-40 right-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-20 left-1/2 w-72 h-72 bg-indigo-200 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose{" "}
              <span className="bg-linear-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Quantum Quiz?
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Our AI-powered platform revolutionizes how you prepare for competitive exams with personalized learning experiences.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index}
                className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-lg border border-blue-100/50 p-8 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className={`w-16 h-16 bg-gradient-to-br ${feature.color} rounded-2xl flex items-center justify-center text-white mb-6 shadow-lg`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Subjects Section */}
      <section id="subjects" className="py-20 bg-linear-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Comprehensive{" "}
              <span className="bg-linear-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Subject Coverage
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Complete syllabus coverage for all major competitive exams with detailed topic-wise practice.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {subjects.map((subject, index) => (
              <div 
                key={index}
                className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-8 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${subject.color}`}>
                    {subject.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">{subject.name}</h3>
                </div>
                
                <div className="space-y-3">
                  {subject.topics.map((topic, topicIndex) => (
                    <div key={topicIndex} className="flex items-center gap-3">
                      <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{topic}</span>
                    </div>
                  ))}
                </div>

                <button className="w-full mt-6 bg-blue-50 hover:bg-blue-100 text-blue-600 font-semibold py-3 rounded-xl transition-colors duration-200 flex items-center justify-center gap-2">
                  Start Practicing
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              How{" "}
              <span className="bg-linear-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                It Works
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "01", title: "Choose Topic", description: "Select any JEE/CET topic you want to practice" },
              { step: "02", title: "AI Generates", description: "Our AI creates personalized questions instantly" },
              { step: "03", title: "Solve & Learn", description: "Attempt questions with real-time timer" },
              { step: "04", title: "Get Feedback", description: "Receive instant solutions and explanations" }
            ].map((step, index) => (
              <div key={index} className="text-center">
                <div className="w-20 h-20 bg-linear-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-2xl mb-6 mx-auto shadow-lg">
                  {step.step}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{step.title}</h3>
                <p className="text-gray-600">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-20 bg-linear-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Success{" "}
              <span className="bg-linear-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Stories
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Join thousands of students who have achieved their dream ranks with Quantum Quiz
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <div 
                key={index}
                className="bg-white rounded-2xl shadow-lg border border-blue-100/50 p-8 hover:shadow-xl transition-all duration-300"
              >
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                    {testimonial.avatar}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{testimonial.name}</h3>
                    <p className="text-sm text-gray-600">{testimonial.exam}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                  ))}
                </div>

                <p className="text-gray-600 mb-4 leading-relaxed">"{testimonial.text}"</p>
                
                <div className="bg-green-50 border border-green-200 rounded-xl p-3">
                  <div className="text-green-800 font-bold text-center">{testimonial.score}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-linear-to-br from-blue-600 to-indigo-700">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Preparation?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join 50,000+ students who are already using Quantum Quiz to ace their competitive exams.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link 
              href="/dashboard"
              className="bg-white text-blue-600 hover:bg-gray-100 px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105 text-lg"
            >
              <Rocket className="w-5 h-5" />
              Start Free Trial
            </Link>
            
            <Link 
              href="/chatbot"
              className="border-2 border-white text-white hover:bg-white hover:text-blue-600 px-8 py-4 rounded-xl font-bold flex items-center gap-3 transition-all duration-300 hover:scale-105 text-lg"
            >
              <Lightbulb className="w-5 h-5" />
              Try AI Chatbot
            </Link>
          </div>

          <div className="mt-8 text-blue-200 text-sm">
            No credit card required • 7-day free trial • Cancel anytime
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Brain className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Quantum Quiz</h3>
                  <p className="text-gray-400 text-sm">JEE/CET Preparation</p>
                </div>
              </div>
              <p className="text-gray-400 text-sm">
                Empowering students with AI-powered learning for competitive exams.
              </p>
            </div>

            {[
              {
                title: "Product",
                links: ["Features", "Subjects", "Pricing", "Testimonials"]
              },
              {
                title: "Resources",
                links: ["Blog", "Guides", "Webinars", "Support"]
              },
              {
                title: "Company",
                links: ["About", "Careers", "Contact", "Privacy"]
              }
            ].map((column, index) => (
              <div key={index}>
                <h4 className="font-bold mb-4">{column.title}</h4>
                <ul className="space-y-2">
                  {column.links.map((link, linkIndex) => (
                    <li key={linkIndex}>
                      <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400 text-sm">
            <p>© 2024 Quantum Quiz. All rights reserved. Made with ❤️ for aspiring engineers.</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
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
      `}</style>
    </div>
  );
}