import { Github, Info } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-border/50">
      <div className="mx-auto max-w-7xl px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
        <p>© 2026 SocialGraph — Data Structures Project</p>
        <div className="flex items-center gap-5">
          <a
            href="https://github.com/AR-S3-8/SocialGraph-DS-Project"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <Github className="h-4 w-4" /> GitHub
          </a>
          <a
            href="#about"
            className="inline-flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <Info className="h-4 w-4" /> Project Information
          </a>
        </div>
      </div>
    </footer>
  );
}