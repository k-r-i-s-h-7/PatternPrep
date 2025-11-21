"use client";
import { Pattern } from "@/types/pattern";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CheckCircle, 
  Zap, 
  AlertTriangle, 
  GitBranch, 
  FileQuestion,
  Info
} from "lucide-react";

interface PatternTabsProps {
  pattern: Pattern;
}

export default function PatternTabs({ pattern }: PatternTabsProps) {
  const {
    solving_technique,
    tricks,
    failure_cases,
    variations,
    evidence_questions,
    metadata
  } = pattern;

  return (
    <Tabs defaultValue="technique" className="w-full">
      <TabsList className="grid w-full grid-cols-6 h-auto p-1 bg-gray-100 rounded-lg">
        <TabsTrigger value="technique" className="data-[state=active]:bg-white gap-2">
          <CheckCircle className="w-4 h-4" />
          <span className="hidden md:inline">Technique</span>
        </TabsTrigger>
        <TabsTrigger value="tricks" className="data-[state=active]:bg-white gap-2">
          <Zap className="w-4 h-4" />
          <span className="hidden md:inline">Tricks</span>
        </TabsTrigger>
        <TabsTrigger value="failures" className="data-[state=active]:bg-white gap-2">
          <AlertTriangle className="w-4 h-4" />
          <span className="hidden md:inline">Failures</span>
        </TabsTrigger>
        <TabsTrigger value="variations" className="data-[state=active]:bg-white gap-2">
          <GitBranch className="w-4 h-4" />
          <span className="hidden md:inline">Variations</span>
        </TabsTrigger>
        <TabsTrigger value="evidence" className="data-[state=active]:bg-white gap-2">
          <FileQuestion className="w-4 h-4" />
          <span className="hidden md:inline">Evidence</span>
        </TabsTrigger>
        <TabsTrigger value="metadata" className="data-[state=active]:bg-white gap-2">
          <Info className="w-4 h-4" />
          <span className="hidden md:inline">Info</span>
        </TabsTrigger>
      </TabsList>

      {/* Solving Technique Tab */}
      <TabsContent value="technique" className="mt-6 space-y-6">
        <Card className="border-2 border-green-200">
          <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
            <CardTitle className="flex items-center gap-2 text-green-900">
              <CheckCircle className="w-6 h-6" />
              Core Method
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <p className="text-lg text-gray-800 mb-6 font-semibold">
              {solving_technique.core_method.name}: {solving_technique.core_method.description}
            </p>
            
            <Separator className="my-6" />

            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Step-by-Step Solution</h3>
              {solving_technique.steps.map((step, idx) => (
                <div key={idx} className="bg-gradient-to-r from-gray-50 to-white p-5 rounded-lg border border-gray-200">
                  <div className="flex items-start gap-4">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold flex-shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-1">
                      <p className="text-base text-gray-900 font-medium mb-3">{step.description}</p>
                      
                      {step.substeps && step.substeps.length > 0 && (
                        <ul className="list-disc list-inside space-y-2 ml-4 text-gray-700">
                          {step.substeps.map((substep, subIdx) => (
                            <li key={subIdx} className="text-sm">{substep}</li>
                          ))}
                        </ul>
                      )}

                      {step.warnings && step.warnings.length > 0 && (
                        <div className="mt-3 p-3 bg-yellow-50 border-l-4 border-yellow-400 rounded">
                          {step.warnings.map((warning, warnIdx) => (
                            <p key={warnIdx} className="text-sm text-yellow-900">
                              <span className="font-bold">⚠️ Warning:</span> {warning}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Separator className="my-6" />

            <div className="bg-purple-50 p-5 rounded-lg border border-purple-200">
              <h4 className="font-bold text-purple-900 mb-3 flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Time-Saving Tips
              </h4>
              {solving_technique.time_saving_tips && (
                <ul className="space-y-2">
                  {solving_technique.time_saving_tips.map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-gray-800">
                      <span className="text-purple-600">💡</span>
                      <span className="text-sm">{tip}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      {/* Tricks Tab */}
      <TabsContent value="tricks" className="mt-6 space-y-4">
        {tricks.map((trick) => (
          <Card key={trick.trick_id} className="border-2 border-yellow-200 hover:shadow-lg transition-shadow">
            <CardHeader className="bg-gradient-to-r from-yellow-50 to-amber-50">
              <CardTitle className="flex items-center gap-2 text-yellow-900">
                <Zap className="w-5 h-5" />
                {trick.title}
                {trick.time_saved_sec && (
                  <Badge variant="outline" className="bg-white ml-auto">
                    ⚡ Saves {trick.time_saved_sec} sec
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-gray-800">{trick.description}</p>
              
              {trick.when_to_use && (
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <p className="text-sm font-semibold text-blue-900 mb-1">When to use:</p>
                  <p className="text-sm text-gray-800">{trick.when_to_use}</p>
                </div>
              )}

              {trick.example && (
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                  <p className="text-sm font-semibold text-gray-900 mb-2">Example:</p>
                  <p className="text-sm text-gray-700 font-mono">{trick.example}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      {/* Failure Cases Tab */}
      <TabsContent value="failures" className="mt-6 space-y-4">
        {failure_cases.map((failure, idx) => (
          <Card key={idx} className="border-2 border-red-200 hover:shadow-lg transition-shadow">
            <CardHeader className="bg-gradient-to-r from-red-50 to-orange-50">
              <CardTitle className="flex items-center gap-2 text-red-900">
                <AlertTriangle className="w-5 h-5" />
                Common Mistake #{idx + 1}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-2">The Mistake:</p>
                <p className="text-gray-800">{failure.mistake_description}</p>
              </div>

              <Separator />

              <div>
                <p className="text-sm font-semibold text-gray-900 mb-2">Why it happens:</p>
                <p className="text-gray-700">{failure.why_it_happens}</p>
              </div>

              <Separator />

              <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                <p className="text-sm font-semibold text-green-900 mb-2">✅ How to avoid:</p>
                <p className="text-gray-800">{failure.how_to_avoid}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      {/* Variations Tab */}
      <TabsContent value="variations" className="mt-6 space-y-4">
        {variations.map((variation) => (
          <Card key={variation.variation_id} className="border-2 border-purple-200 hover:shadow-lg transition-shadow">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50">
              <CardTitle className="flex items-center gap-2 text-purple-900">
                <GitBranch className="w-5 h-5" />
                {variation.title}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-2">Difference from main pattern:</p>
                <p className="text-gray-800">{variation.difference_from_main_pattern}</p>
              </div>

              {variation.additional_steps && variation.additional_steps.length > 0 && (
                <>
                  <Separator />
                  <div>
                    <p className="text-sm font-semibold text-gray-900 mb-3">Additional Steps:</p>
                    <ol className="list-decimal list-inside space-y-2">
                      {variation.additional_steps.map((step, idx) => (
                        <li key={idx} className="text-gray-800">{step}</li>
                      ))}
                    </ol>
                  </div>
                </>
              )}

              {variation.example_question && (
                <>
                  <Separator />
                  <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                    <p className="text-sm font-semibold text-gray-900 mb-2">Example Question:</p>
                    <p className="text-sm text-gray-700">{variation.example_question}</p>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      {/* Evidence Questions Tab */}
      <TabsContent value="evidence" className="mt-6 space-y-4">
        {evidence_questions.map((question, idx) => (
          <Card key={idx} className="border-2 border-blue-200 hover:shadow-lg transition-shadow">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-cyan-50">
              <CardTitle className="flex items-center gap-2 text-blue-900 text-base">
                <FileQuestion className="w-5 h-5" />
                Question #{idx + 1}
                <div className="ml-auto flex gap-2">
                  {question.exam_type && (
                    <Badge variant="outline" className="bg-white">
                      {question.exam_type}
                    </Badge>
                  )}
                  {question.difficulty && (
                    <Badge variant="outline" className="bg-white">
                      {question.difficulty}
                    </Badge>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <p className="text-gray-800 mb-4">{question.question_text}</p>
              {question.source && (
                <p className="text-sm text-gray-500">
                  <span className="font-semibold">Source:</span> {question.source}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </TabsContent>

      {/* Metadata Tab */}
      <TabsContent value="metadata" className="mt-6">
        <Card className="border-2 border-gray-200">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50">
            <CardTitle className="flex items-center gap-2">
              <Info className="w-6 h-6" />
              Pattern Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <p className="text-sm text-gray-500 mb-1">Pattern ID</p>
                <p className="text-gray-900 font-mono">{metadata.pattern_id}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Chapter</p>
                <p className="text-gray-900">{metadata.chapter}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Subject</p>
                <p className="text-gray-900">{metadata.subject}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Class</p>
                <p className="text-gray-900">{metadata.class}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Difficulty</p>
                <Badge>{metadata.difficulty}</Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Risk Level</p>
                <Badge variant="outline">{metadata.risk_of_wrong_answer}</Badge>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Expected Time</p>
                <p className="text-gray-900">{metadata.expected_time_sec} seconds</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-1">Validation Status</p>
                <Badge variant="outline" className="capitalize">{metadata.validation_status}</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
