import * as React from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="block text-xs uppercase tracking-[0.16em] text-muted-foreground mb-2">{label}</span>
      {children}
    </label>
  );
}

export const TextInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      {...props}
      className={cn(
        "w-full h-11 px-3.5 rounded-lg bg-card/50 border border-border text-foreground placeholder:text-muted-foreground/60 outline-none transition focus:border-sg-purple focus:ring-2 focus:ring-sg-purple/30",
        className,
      )}
    />
  ),
);
TextInput.displayName = "TextInput";

export function PrimaryButton({
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 h-11 px-5 rounded-lg bg-gradient-to-r from-sg-purple to-sg-cyan text-background font-medium transition-opacity hover:opacity-90 disabled:opacity-50 glow-purple",
        className,
      )}
    />
  );
}

export function GhostButton({
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg bg-card/50 border border-border text-foreground hover:bg-card transition-colors",
        className,
      )}
    />
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full min-h-[180px] items-center justify-center text-center text-sm text-muted-foreground">
      {children}
    </div>
  );
}