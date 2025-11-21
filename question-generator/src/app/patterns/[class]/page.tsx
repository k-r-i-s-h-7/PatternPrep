"use client";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { 
  ArrowLeft,
  Atom,
  Calculator,
  FlaskConical,
  ChevronRight,
  Trophy,
  BookOpen,
  Zap,
  Target
} from "lucide-react";
import { useState } from "react";

// Helper function to convert chapter name to ID
const toChapterId = (name: string): string => {
  return name.toLowerCase()
    .replace(/[,()]/g, '') // Remove commas, parentheses
    .replace(/:/g, '') // Remove colons
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .replace(/^-|-$/g, ''); // Remove leading/trailing hyphens
};

// NCERT Chapter Names for JEE/NEET (Class 11 & 12)
const physics_11_base = [
  "Physical World",
  "Units and Measurements",
  "Motion in a Straight Line",
  "Motion in a Plane",
  "Laws of Motion",
  "Work, Energy and Power",
  "System of Particles and Rotational Motion",
  "Gravitation",
  "Mechanical Properties of Solids",
  "Mechanical Properties of Fluids",
  "Thermal Properties of Matter",
  "Thermodynamics",
  "Kinetic Theory",
  "Oscillations",
  "Waves",
];

const physics_12_base = [
  "Electric Charges and Fields",
  "Electrostatic Potential and Capacitance",
  "Current Electricity",
  "Moving Charges and Magnetism",
  "Magnetism and Matter",
  "Electromagnetic Induction",
  "Alternating Current",
  "Electromagnetic Waves",
  "Ray Optics and Optical Instruments",
  "Wave Optics",
  "Dual Nature of Radiation and Matter",
  "Atoms",
  "Nuclei",
  "Semiconductor Electronics: Materials, Devices and Simple Circuits",
];

const chemistry_11_base = [
  "Some Basic Concepts of Chemistry",
  "Structure of Atom",
  "Classification of Elements and Periodicity in Properties",
  "Chemical Bonding and Molecular Structure",
  "Thermodynamics",
  "Equilibrium",
  "Redox Reactions",
  "Organic Chemistry: Some Basic Principles and Techniques",
  "Hydrocarbons",
];

const chemistry_12_base = [
  "Solutions",
  "Electrochemistry",
  "Chemical Kinetics",
  "The d- and f-Block Elements",
  "Coordination Compounds",
  "Haloalkanes and Haloarenes",
  "Alcohols, Phenols and Ethers",
  "Aldehydes, Ketones and Carboxylic Acids",
  "Amines",
  "Biomolecules",
];

const maths_11_base = [
  "Sets",
  "Relations and Functions",
  "Trigonometric Functions",
  "Complex Numbers and Quadratic Equations",
  "Linear Inequalities",
  "Permutations and Combinations",
  "Binomial Theorem",
  "Sequences and Series",
  "Straight Lines",
  "Conic Sections",
  "Introduction to Three Dimensional Geometry",
  "Limits and Derivatives",
  "Statistics",
  "Probability",
];

const maths_12_base = [
  "Relations and Functions",
  "Inverse Trigonometric Functions",
  "Matrices",
  "Determinants",
  "Continuity and Differentiability",
  "Application of Derivatives",
  "Integrals",
  "Application of Integrals",
  "Differential Equations",
  "Vector Algebra",
  "Three Dimensional Geometry",
  "Linear Programming",
  "Probability",
];

// Reorder Physics chapters - priority chapters at top
const priorityPhysicsChapters = [
  "Laws of Motion",
  "Motion in a Plane",
  "Motion in a Straight Line",
  "Units and Measurements"
];

const reorderPhysics = (chapters: string[]): string[] => {
  const priority: string[] = [];
  const others: string[] = [];
  
  chapters.forEach(chapter => {
    if (priorityPhysicsChapters.includes(chapter)) {
      priority.push(chapter);
    } else {
      others.push(chapter);
    }
  });
  
  // Sort priority in the order specified
  priority.sort((a, b) => {
    return priorityPhysicsChapters.indexOf(a) - priorityPhysicsChapters.indexOf(b);
  });
  
  return [...priority, ...others];
};

// Reorder Chemistry chapters - Hydrocarbons at top
const reorderChemistry = (chapters: string[]): string[] => {
  const hydrocarbons = chapters.filter(ch => ch === "Hydrocarbons");
  const others = chapters.filter(ch => ch !== "Hydrocarbons");
  return [...hydrocarbons, ...others];
};

// Convert chapter arrays to objects with id and topics
const toChapterObjects = (names: string[]) => {
  return names.map(name => ({
    id: toChapterId(name),
    name: name,
    topics: 12 // Default topic count
  }));
};

// Chapter data structure
const chaptersData: Record<string, {
  title: string;
  subjects: Record<string, {
    name: string;
    icon: any;
    color: string;
    bgColor: string;
    borderColor: string;
    chapters: Array<{ id: string; name: string; topics: number; }>;
  }>;
}> = {
  "11th": {
    title: "Class 11th",
    subjects: {
      physics: {
        name: "Physics",
        icon: Atom,
        color: "from-red-500 to-orange-500",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        chapters: toChapterObjects(reorderPhysics(physics_11_base))
      },
      chemistry: {
        name: "Chemistry",
        icon: FlaskConical,
        color: "from-green-500 to-emerald-500",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        chapters: toChapterObjects(reorderChemistry(chemistry_11_base))
      },
      mathematics: {
        name: "Mathematics",
        icon: Calculator,
        color: "from-blue-500 to-indigo-500",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        chapters: toChapterObjects(maths_11_base)
      }
    }
  },
  "12th": {
    title: "Class 12th",
    subjects: {
      physics: {
        name: "Physics",
        icon: Atom,
        color: "from-red-500 to-orange-500",
        bgColor: "bg-red-50",
        borderColor: "border-red-200",
        chapters: toChapterObjects(reorderPhysics(physics_12_base))
      },
      chemistry: {
        name: "Chemistry",
        icon: FlaskConical,
        color: "from-green-500 to-emerald-500",
        bgColor: "bg-green-50",
        borderColor: "border-green-200",
        chapters: toChapterObjects(reorderChemistry(chemistry_12_base))
      },
      mathematics: {
        name: "Mathematics",
        icon: Calculator,
        color: "from-blue-500 to-indigo-500",
        bgColor: "bg-blue-50",
        borderColor: "border-blue-200",
        chapters: toChapterObjects(maths_12_base)
      }
    }
  }
};

export default function ChapterSelectionPage() {
  const params = useParams();
  const router = useRouter();
  const classId = params.class as string;
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);

  const classData = chaptersData[classId];

  if (!classData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-800 mb-4">Invalid Class</h1>
          <Link href="/patterns" className="text-blue-600 hover:text-blue-800 font-medium">
            Go back to class selection
          </Link>
        </div>
      </div>
    );
  }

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
                {classData.title} - Chapter Selection
              </p>
            </div>
          </Link>

          <Link
            href="/patterns"
            className="text-gray-600 hover:text-gray-900 font-medium flex items-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Classes
          </Link>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-gray-900">{classData.title} </span>
            <span className="bg-gradient-to-br from-orange-600 to-red-600 bg-clip-text text-transparent">
              Chapter Patterns
            </span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Select a subject to explore chapter-wise patterns and strategies
          </p>
        </div>

        {/* Subject Tabs */}
        <div className="flex justify-center gap-4 mb-12">
          {Object.entries(classData.subjects).map(([key, subject]) => {
            const Icon = subject.icon;
            const isActive = selectedSubject === key || (!selectedSubject && key === 'physics');
            
            return (
              <button
                key={key}
                onClick={() => setSelectedSubject(key)}
                className={`flex items-center gap-3 px-6 py-3 rounded-xl font-semibold transition-all ${
                  isActive
                    ? `bg-gradient-to-r ${subject.color} text-white shadow-lg scale-105`
                    : `${subject.bgColor} ${subject.borderColor} border-2 text-gray-700 hover:shadow-md`
                }`}
              >
                <Icon className="w-5 h-5" />
                {subject.name}
              </button>
            );
          })}
        </div>

        {/* Chapters Grid */}
        {Object.entries(classData.subjects).map(([key, subject]) => {
          const isVisible = selectedSubject === key || (!selectedSubject && key === 'physics');
          if (!isVisible) return null;

          return (
            <div key={key} className="space-y-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${subject.color} rounded-lg flex items-center justify-center`}>
                    <subject.icon className="w-6 h-6 text-white" />
                  </div>
                  {subject.name} Chapters
                </h2>
                <span className="text-gray-600 font-medium">
                  {subject.chapters.length} chapters available
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {subject.chapters.map((chapter, index) => (
                  <Link
                    key={chapter.id}
                    href={`/patterns/${classId}/${chapter.id}`}
                    className={`group bg-white rounded-2xl shadow-lg border-2 ${subject.borderColor} p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300`}
                  >
                    <div className="space-y-4">
                      {/* Chapter Number Badge */}
                      <div className="flex items-center justify-between">
                        <div className={`${subject.bgColor} px-3 py-1 rounded-lg border ${subject.borderColor}`}>
                          <span className="text-sm font-bold text-gray-700">
                            Chapter {index + 1}
                          </span>
                        </div>
                        <div className={`w-8 h-8 bg-gradient-to-br ${subject.color} rounded-lg flex items-center justify-center text-white shadow-md group-hover:scale-110 transition-transform`}>
                          <ChevronRight className="w-5 h-5" />
                        </div>
                      </div>

                      {/* Chapter Name */}
                      <h3 className="text-lg font-bold text-gray-900 leading-tight group-hover:text-blue-600 transition-colors">
                        {chapter.name}
                      </h3>

                      {/* Topics Count */}
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <BookOpen className="w-4 h-4" />
                        <span>{chapter.topics} patterns available</span>
                      </div>

                      {/* Progress Indicator (optional - can be dynamic later) */}
                      <div className="pt-2 border-t border-gray-200">
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <span>Click to explore</span>
                          <Zap className="w-4 h-4 text-orange-500" />
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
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
