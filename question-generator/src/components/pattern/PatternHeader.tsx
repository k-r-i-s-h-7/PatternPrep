"use client";
import { Pattern } from "@/types/pattern";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, AlertTriangle, TrendingUp, Calendar } from "lucide-react";

interface PatternHeaderProps {
  pattern: Pattern;
}

const difficultyColors = {
  Low: { bg: "bg-green-100", text: "text-green-800", border: "border-green-300" },
  Medium: { bg: "bg-yellow-100", text: "text-yellow-800", border: "border-yellow-300" },
  High: { bg: "bg-red-100", text: "text-red-800", border: "border-red-300" }
};

const riskColors = {
  Low: { bg: "bg-blue-100", text: "text-blue-800", border: "border-blue-300" },
  Medium: { bg: "bg-orange-100", text: "text-orange-800", border: "border-orange-300" },
  High: { bg: "bg-red-100", text: "text-red-800", border: "border-red-300" }
};

export default function PatternHeader({ pattern }: PatternHeaderProps) {
  const { metadata, pattern_name, pattern_summary } = pattern;
  const difficultyColor = difficultyColors[metadata.difficulty];
  const riskColor = riskColors[metadata.risk_of_wrong_answer];

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span>{metadata.class}</span>
        <span>•</span>
        <span>{metadata.subject}</span>
        <span>•</span>
        <span className="font-semibold text-gray-900">{metadata.chapter}</span>
      </div>

      {/* Main Header Card */}
      <Card className="border-2 border-blue-200 bg-gradient-to-br from-white to-blue-50">
        <CardContent className="p-8">
          <div className="space-y-6">
            {/* Title and Badges */}
            <div>
              <div className="flex items-start justify-between gap-4 mb-4">
                <h1 className="text-4xl font-bold text-gray-900 leading-tight flex-1">
                  {pattern_name}
                </h1>
                <div className="flex gap-2 flex-shrink-0">
                  <div className={`px-4 py-2 rounded-lg border-2 ${difficultyColor.bg} ${difficultyColor.border}`}>
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4" />
                      <span className={`text-sm font-bold ${difficultyColor.text}`}>
                        {metadata.difficulty} Difficulty
                      </span>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-lg border-2 ${riskColor.bg} ${riskColor.border}`}>
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span className={`text-sm font-bold ${riskColor.text}`}>
                        {metadata.risk_of_wrong_answer} Risk
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Summary */}
              <p className="text-lg text-gray-700 leading-relaxed">
                {pattern_summary}
              </p>
            </div>

            {/* Metadata Row */}
            <div className="flex flex-wrap gap-6 pt-4 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide">Avg Time</div>
                  <div className="text-sm font-bold text-gray-900">
                    {metadata.expected_time_sec} sec
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500 uppercase tracking-wide">Status</div>
                  <div className="text-sm font-bold text-gray-900 capitalize">
                    {metadata.validation_status}
                  </div>
                </div>
              </div>

              {pattern.tags && pattern.tags.length > 0 && (
                <div className="flex items-center gap-2 flex-1">
                  <div className="text-xs text-gray-500 uppercase tracking-wide">Tags:</div>
                  <div className="flex flex-wrap gap-2">
                    {pattern.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="bg-white">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
