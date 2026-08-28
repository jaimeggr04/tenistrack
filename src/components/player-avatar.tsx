import Image from "next/image";
import clsx from "clsx";

export function PlayerAvatar({
  name,
  avatarUrl,
  size = 36,
  className,
}: {
  name: string;
  avatarUrl?: string;
  size?: number;
  className?: string;
}) {
  if (avatarUrl) {
    return (
      <Image
        src={avatarUrl}
        alt={name}
        width={size}
        height={size}
        unoptimized={avatarUrl.startsWith("data:")}
        className={clsx("rounded-full border border-border-line object-cover", className)}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      style={{ width: size, height: size }}
      className={clsx(
        "flex items-center justify-center rounded-full bg-court font-mono text-xs font-semibold text-chalk",
        className,
      )}
    >
      {name.slice(0, 2).toUpperCase()}
    </span>
  );
}
