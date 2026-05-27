import { Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

interface Props {
  title: string;
  back?: string;
  onBack?: () => void;
  right?: ReactNode;
}

export function Header({ title, back, onBack, right }: Props) {
  const backBtnClass =
    "-ml-1 flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-muted";
  return (
    <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-border bg-background/90 px-4 py-3 backdrop-blur">
      {onBack ? (
        <button type="button" onClick={onBack} className={backBtnClass} aria-label="Back">
          <ChevronLeft className="h-5 w-5" />
        </button>
      ) : back ? (
        <Link to={back} className={backBtnClass} aria-label="Back">
          <ChevronLeft className="h-5 w-5" />
        </Link>
      ) : null}
      <h1 className="flex-1 text-base font-semibold tracking-tight">{title}</h1>
      {right}
    </header>
  );
}
