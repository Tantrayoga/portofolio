/*
  Architectural frame: a 1px hairline box with a crosshair at each corner.
  Reserved for the technical modules (the case-study metrics, the architecture
  stepper, the skills canvas) so the registration marks keep meaning something.
*/
export default function Frame({
  children,
  className,
  as: Tag = "div",
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "section" | "figure" | "article";
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag className={`frame ${className ?? ""}`} {...rest}>
      {(["tl", "tr", "bl", "br"] as const).map((corner) => (
        <span key={corner} aria-hidden className="frame-mark" data-corner={corner} />
      ))}
      {children}
    </Tag>
  );
}
