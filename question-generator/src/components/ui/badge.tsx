// Temporary Badge component - will be replaced by ShadCN
import { ReactNode } from "react";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export function Badge({ 
  children, 
  variant = "default",
  className = "" 
}: { 
  children: ReactNode; 
  variant?: BadgeVariant;
  className?: string;
}) {
  const variants = {
    default: "bg-primary text-primary-foreground hover:bg-primary/80",
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/80",
    outline: "text-foreground border border-input bg-background hover:bg-accent hover:text-accent-foreground"
  };

  return (
    <div className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 ${variants[variant]} ${className}`}>
      {children}
    </div>
  );
}
