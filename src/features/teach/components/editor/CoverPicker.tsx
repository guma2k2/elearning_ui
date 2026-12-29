import { useState, type ChangeEvent } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { FieldError } from "@/components/ui/Field";
import { useMessages } from "@/i18n/LanguageProvider";
import { PHOTO_TYPES, choosePhoto, type ChosenPhoto } from "@/utils/media";

/** Fills its parent, which must be positioned. */
export function Cover({ url }: { url: string | undefined }) {
  const { teach } = useMessages();

  return url ? (
    <Image
      src={url}
      alt=""
      fill
      sizes="264px"
      className="object-cover"
      unoptimized={url.startsWith("blob:")}
    />
  ) : (
    <span className="absolute inset-0 grid place-items-center">
      <ImageIcon className="h-7 w-7 text-muted-foreground" aria-hidden />
      <span className="sr-only">{teach.noCover}</span>
    </span>
  );
}

interface CoverPickerProps {
  /** The chosen or the saved picture. */
  url: string | undefined;
  isChosen: boolean;
  onChoose: (cover: ChosenPhoto) => void;
}

export function CoverPicker({ url, isChosen, onChoose }: CoverPickerProps) {
  const { editor, settings } = useMessages();
  const [isRefused, setIsRefused] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Choosing the same file again has to count as a change.
    event.target.value = "";
    if (!file) return;

    const cover = choosePhoto(file);
    setIsRefused(cover === null);
    if (cover) onChoose(cover);
  };

  return (
    <div className="flex flex-wrap items-center gap-4">
      <label className="relative aspect-video w-60 max-w-full shrink-0 cursor-pointer overflow-hidden rounded-lg border bg-muted hover:ring-2 hover:ring-primary has-disabled:pointer-events-none has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2">
        <input
          type="file"
          accept={PHOTO_TYPES.join(",")}
          onChange={handleChange}
          aria-label={editor.chooseCover}
          aria-describedby="cover-hint"
          className="sr-only"
        />
        <Cover url={url} />
      </label>
      <div className="flex-[1_1_180px] space-y-1">
        <p className="font-semibold">{editor.cover}</p>
        <p id="cover-hint" className="text-xs text-muted-foreground">
          {editor.coverHint}
        </p>
        {isRefused && <FieldError>{settings.photoRefused}</FieldError>}
        {!isRefused && isChosen && (
          <p role="status" className="text-xs">
            {editor.coverChosen}
          </p>
        )}
      </div>
    </div>
  );
}
