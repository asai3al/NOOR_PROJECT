"use client";

import { usePlayer } from "@/components/player/audio-provider";
import { HeartIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function FavoriteReciterButton({
  reciterId,
  reciterName,
  className,
}: {
  reciterId: number;
  reciterName: string;
  className?: string;
}) {
  const player = usePlayer();
  const favorite = player.isFavoriteReciter(reciterId);

  return (
    <button
      type="button"
      onClick={() => player.toggleFavoriteReciter(reciterId)}
      aria-pressed={favorite}
      aria-label={
        favorite ? `إزالة ${reciterName} من المفضلة` : `إضافة ${reciterName} إلى المفضلة`
      }
      className={cn(
        "inline-flex h-11 w-fit items-center gap-2 self-start rounded-lg border px-4 text-[12.5px] font-semibold transition-colors",
        favorite
          ? "border-gold-300 bg-gold-100 text-gold-700"
          : "border-line bg-white text-navy-900 hover:border-gold-400",
        className,
      )}
    >
      <HeartIcon filled={favorite} className="h-4 w-4" />
      {favorite ? "في المفضلة" : "أضف إلى المفضلة"}
    </button>
  );
}
