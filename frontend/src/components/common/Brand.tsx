export function Logo({
  light = false,
  size = 28,
  variant = "compact",
}: {
  light?: boolean;
  size?: number;
  variant?: "compact" | "primary";
}) {
  const base = "/images/Brand%20Identity/svg/";

  const src =
    variant === "primary"
      ? `${base}primary-horizontal.svg`
      : light
        ? `${base}compact-on-dark-transparent.svg`
        : `${base}compact-light.svg`;

  return (
    <img
      src={src}
      alt="TERRAVANT — Intelligence That Grows"
      style={{
        display: "block",
        height: size,
        width: "auto",
        maxWidth: "100%",
        objectFit: "contain",
        flexShrink: 0,
      }}
    />
  );
}
