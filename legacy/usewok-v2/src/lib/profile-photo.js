/** Crop photos edge-to-edge; logo framing is a separate operation. */
export function profileCrop(width, height) {
  const side = Math.min(width, height);
  return { x: (width - side) / 2, y: (height - side) / 2, side };
}

export function cropProfilePhoto(file, size = 256) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      try {
        const crop = profileCrop(image.naturalWidth, image.naturalHeight);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Photo cropping unavailable");
        context.drawImage(image, crop.x, crop.y, crop.side, crop.side, 0, 0, size, size);
        resolve(canvas.toDataURL("image/png"));
      } catch (error) { reject(error); }
      finally { URL.revokeObjectURL(url); }
    };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Photo unavailable")); };
    image.src = url;
  });
}

/** Remove only legacy transparent padding, never infer borders from a portrait's colors. */
export function normalizeProfilePhoto(source, size = 256) {
  if (!source?.startsWith("data:image/")) return Promise.resolve(source);
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d", { willReadFrequently: true });
        if (!context) { resolve(source); return; }
        context.drawImage(image, 0, 0);
        const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
        let left = canvas.width, top = canvas.height, right = -1, bottom = -1;
        for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++) {
          if (pixels[(y * canvas.width + x) * 4 + 3] > 16) { left = Math.min(left, x); right = Math.max(right, x); top = Math.min(top, y); bottom = Math.max(bottom, y); }
        }
        if (right < left || bottom < top || (left === 0 && top === 0 && right === canvas.width - 1 && bottom === canvas.height - 1)) { resolve(source); return; }
        const crop = profileCrop(right - left + 1, bottom - top + 1);
        const output = document.createElement("canvas"); output.width = output.height = size;
        const target = output.getContext("2d");
        if (!target) { resolve(source); return; }
        target.drawImage(canvas, left + crop.x, top + crop.y, crop.side, crop.side, 0, 0, size, size);
        resolve(output.toDataURL("image/png"));
      } catch { resolve(source); }
    };
    image.onerror = () => resolve(source);
    image.src = source;
  });
}