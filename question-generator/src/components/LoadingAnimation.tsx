export default function LoadingAnimation({ text = "Loading..." }: { text?: string }) {
  return (
    <div className="flex items-center gap-4">
      <div className="flex gap-1">
        <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '0ms' }}></div>
        <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '150ms' }}></div>
        <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '300ms' }}></div>
        <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '450ms' }}></div>
        <div className="w-2 h-6 bg-blue-400 rounded-full animate-wave" style={{ animationDelay: '600ms' }}></div>
      </div>
      <div className="text-gray-600 font-medium">
        {text}
      </div>
      
      <style jsx>{`
        @keyframes wave {
          0%, 60%, 100% { transform: scaleY(0.5); }
          30% { transform: scaleY(1); }
        }
        .animate-wave {
          animation: wave 1.2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}