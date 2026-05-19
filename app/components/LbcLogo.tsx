import Image from "next/image";

interface LbcLogoProps {
  className?: string;
  width?: number;
  height?: number;
}

export default function LbcLogo({ className = "", width = 140, height = 140 }: LbcLogoProps) {
  return (
    <Image
      src="/main-logo.png"
      alt="LBC Logo"
      width={width}
      height={height}
      className={className}
      priority
    />
  );
}
