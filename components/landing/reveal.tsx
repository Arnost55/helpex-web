import type { ReactNode } from "react";

type RevealDelay = 0 | 1 | 2 | 3 | 4;

interface RevealProps {
  children: ReactNode;
  delay?: RevealDelay;
  immediate?: boolean;
  className?: string;
}

export function Reveal({ children, className = "" }: RevealProps) {
  return <div className={className}>{children}</div>;
}
