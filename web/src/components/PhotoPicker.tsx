"use client";
/**
 * Photo picker for the owner's phone: pick several photos at once (gallery or camera);
 * each is shrunk on the phone to at most 1600px before upload, so a 6 MB camera photo
 * becomes ~300 KB and fits the upload limit. If a photo can't be shrunk (rare formats),
 * it is sent as it is and the server's own size/type checks still apply.
 */
import { useRef, useState } from "react";

const MAX_SIDE = 1600;
const MAX_FILES = 8;

async function shrink(file: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 900_000 && /jpe?g|webp/.test(file.type)) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob: Blob | null = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    if (!blob) return file;
    return new File([blob], file.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch {
    return file;
  }
}

export function PhotoPicker({ name = "file" }: { name?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState("");
  return (
    <label className="fld">
      <span>Photos (choose up to {MAX_FILES} at once)</span>
      <input
        ref={ref}
        type="file"
        name={name}
        accept="image/*"
        multiple
        required
        onChange={async (e) => {
          const input = e.currentTarget;
          const picked = [...(input.files ?? [])].slice(0, MAX_FILES);
          if (!picked.length) return setNote("");
          setNote("Preparing photos…");
          const ready = await Promise.all(picked.map(shrink));
          try {
            const dt = new DataTransfer();
            ready.forEach((f) => dt.items.add(f));
            input.files = dt.files;
          } catch { /* older browsers: originals are sent */ }
          const kb = Math.round(ready.reduce((n, f) => n + f.size, 0) / 1024);
          setNote(`${ready.length} photo${ready.length === 1 ? "" : "s"} ready (${kb} KB). Tap Upload photos.`);
        }}
      />
      {note && <small className="muted" aria-live="polite">{note}</small>}
    </label>
  );
}
