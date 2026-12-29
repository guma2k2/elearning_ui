import { useState, type ChangeEvent } from "react";
import { Camera } from "lucide-react";
import { PersonAvatar } from "@/components/PersonAvatar";
import { FieldError } from "@/components/ui/Field";
import { useMessages } from "@/i18n/LanguageProvider";
import { MAX_IMAGE_MB } from "@/utils/media";

const PHOTO_TYPES: readonly string[] = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export interface ChosenPhoto {
  file: File;
  url: string;
}

interface PhotoPickerProps {
  name: string;
  savedPhoto: string;
  chosenPhoto: ChosenPhoto | null;
  onChoose: (photo: ChosenPhoto) => void;
}

export function PhotoPicker({
  name,
  savedPhoto,
  chosenPhoto,
  onChoose,
}: PhotoPickerProps) {
  const { settings } = useMessages();
  const [isRefused, setIsRefused] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Choosing the same file again has to count as a change.
    event.target.value = "";
    if (!file) return;

    const isAllowed =
      PHOTO_TYPES.includes(file.type) &&
      file.size <= MAX_IMAGE_MB * 1024 * 1024;
    setIsRefused(!isAllowed);
    if (isAllowed) {
      onChoose({ file, url: URL.createObjectURL(file) });
    }
  };

  return (
    <div className="flex items-center gap-4">
      <label className="group relative shrink-0 cursor-pointer rounded-full has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-offset-2">
        <input
          type="file"
          accept={PHOTO_TYPES.join(",")}
          onChange={handleChange}
          aria-label={settings.changePhoto}
          aria-describedby="photo-hint"
          className="sr-only"
        />
        <PersonAvatar
          name={name}
          photo={chosenPhoto?.url ?? savedPhoto}
          className="h-[88px] w-[88px] bg-inverse text-[28px] text-inverse-foreground group-hover:ring-4 group-hover:ring-accent"
        />
        <span
          aria-hidden
          className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full border-2 border-card bg-primary text-primary-foreground"
        >
          <Camera className="h-4 w-4" />
        </span>
      </label>
      <div className="min-w-0 space-y-1">
        <p className="break-words font-semibold">{name}</p>
        <p id="photo-hint" className="text-xs text-muted-foreground">
          {settings.photoHint}
        </p>
        {isRefused && <FieldError>{settings.photoRefused}</FieldError>}
        {!isRefused && chosenPhoto && (
          <p role="status" className="text-xs">
            {settings.photoChosen}
          </p>
        )}
      </div>
    </div>
  );
}
