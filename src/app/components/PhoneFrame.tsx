import { ReactNode } from "react";

interface PhoneFrameProps {
  children: ReactNode;
  label: string;
}

export function PhoneFrame({ children, label }: PhoneFrameProps) {
  return (
    <div className="flex flex-col items-center gap-4 shrink-0">
      <div
        style={{
          width: "390px",
          height: "844px",
          borderRadius: "40px",
          overflow: "hidden",
          position: "relative",
          display: "flex",
          flexDirection: "column",
          backgroundColor: "var(--background)",
          boxShadow:
            "0 40px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)",
        }}
      >
        {children}
      </div>
      <span
        style={{
          color: "var(--muted-foreground)",
          fontSize: "0.75rem",
          fontFamily: "var(--font-family)",
          letterSpacing: "0.04em",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
    </div>
  );
}
