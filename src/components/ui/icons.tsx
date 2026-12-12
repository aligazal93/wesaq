import Image from "next/image";

type IconProps = { name: string; size?: number; className?: string };

export function FigmaIcon({ name, size = 20, className }: IconProps) {
  return (
    <Image
      alt=""
      aria-hidden="true"
      className={className}
      height={size}
      src={`/assets/figma/${name}.svg`}
      width={size}
    />
  );
}
