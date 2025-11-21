"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Pattern } from "@/types/pattern";
import PatternLoadingAnimation from "@/components/pattern/PatternLoadingAnimation";
import PatternHeader from "@/components/pattern/PatternHeader";
import PatternTabs from "@/components/pattern/PatternTabs";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";


export default function PatternDisplayPage() {
  const params = useParams();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [error, setError] = useState<string | null>(null);

  const classNumber = params.class as string;
  const chapterId = params.chapter as string;

  useEffect(() => {
    async function fetchPattern() {
      try {
        const response = await fetch(`/api/patterns/${classNumber}/${chapterId}`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch pattern: ${response.statusText}`);
        }

        const data: Pattern = await response.json();
        setPattern(data);
      } catch (err) {
        console.error("Error fetching pattern:", err);
        setError(err instanceof Error ? err.message : "Failed to load pattern");
      }
    }

    fetchPattern();
  }, [classNumber, chapterId]);

  const handleLoadingComplete = () => {
    setIsLoading(false);
  };

  if (isLoading) {
    // Convert chapter ID to readable name
    const chapterName = chapterId
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
    
    return <PatternLoadingAnimation chapterName={chapterName} onComplete={handleLoadingComplete} />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white rounded-2xl shadow-2xl p-12 text-center border-2 border-red-200">
          <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Oops! Something went wrong</h2>
          <p className="text-gray-600 mb-8">{error}</p>
          <Link
            href={`/patterns/${classNumber}`}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all font-semibold shadow-lg hover:shadow-xl"
          >
            <ChevronLeft className="w-5 h-5" />
            Back to Chapters
          </Link>
        </div>
      </div>
    );
  }

  if (!pattern) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header with Back Button */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link
            href={`/patterns/${classNumber}`}
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors group"
          >
            <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium">Back to Chapters</span>
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          {/* Pattern Header */}
          <PatternHeader pattern={pattern} />

          {/* Pattern Content Tabs */}
          <PatternTabs pattern={pattern} />
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-200 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600 text-sm">
            <p>Pattern curated from <span className="font-bold text-blue-600">10,000+ questions</span></p>
            <p className="mt-2">Validated by top 1% performers</p>
          </div>
        </div>
      </div>
    </div>
  );
}

