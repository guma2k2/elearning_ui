import Image from "next/image";
import { cn } from "@/utils/cn";

interface PersonAvatarProps {
  name: string;
  photo: string;
  className?: string;
}

/** Decorative: the name stands next to it. */
export function PersonAvatar({ name, photo, className }: PersonAvatarProps) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], ...words.slice(1).slice(-1)]
    .map((word) => word.charAt(0).toUpperCase())
    .join("");

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold",
        className
      )}
    >
      {photo ? (
        <Image
          src={photo}
          alt=""
          fill
          sizes="96px"
          className="object-cover"
          unoptimized={photo.startsWith("blob:")}
        />
      ) : (
        initials
      )}
    </span>
  );
}
