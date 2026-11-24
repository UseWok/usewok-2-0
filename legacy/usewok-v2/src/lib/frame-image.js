/**
 * Smart, zero-cost image framing (runs fully in the browser):
 * trims uniform borders (white background, solid color or transparent margins),
 * then centers the content on a transparent square with breathing room.
 * Output is a PNG data URL so transparency is preserved — no visible "square".
 */
export function frameImage(file, { size = 256, padding = 0.14, tolerance = 14 } = {}) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        const src = document.createElement("canvas");
        src.width = w;
        src.height = h;
        const ctx = src.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const { data } = ctx.getImageData(0, 0, w, h);

        // Reference border color: average of the four corners.
        const corner = (x, y) => { const i = (y * w + x) * 4; return [data[i], data[i + 1], data[i + 2], data[i + 3]]; };
        const corners = [corner(0, 0), corner(w - 1, 0), corner(0, h - 1), corner(w - 1, h - 1)];
        const ref = [0, 1, 2, 3].map((c) => corners.reduce((s, p) => s + p[c], 0) / 4);

        const isBorder = (x, y) => {
          const i = (y * w + x) * 4;
          if (data[i + 3] < 16) return true; // transparent margin
          return Math.abs(data[i] - ref[0]) <= tolerance && Math.abs(data[i + 1] - ref[1]) <= tolerance && Math.abs(data[i + 2] - ref[2]) <= tolerance && Math.abs(data[i + 3] - ref[3]) <= tolerance;
        };
        const rowUniform = (y) => { for (let x = 0; x < w; x += 2) if (!isBorder(x, y)) return false; return true; };
        const colUniform = (x) => { for (let y = 0; y < h; y += 2) if (!isBorder(x, y)) return false; return true; };

        let top = 0;
        let bottom = h - 1;
        let left = 0;
        let right = w - 1;
        while (top < bottom && rowUniform(top)) top++;
        while (bottom > top && rowUniform(bottom)) bottom--;
        while (left < right && colUniform(left)) left++;
        while (right > left && colUniform(right)) right--;
        // Never trim more than 45% per side — a real photo must stay intact.
        top = Math.min(top, Math.floor(h * 0.45));
        bottom = Math.max(bottom, Math.ceil(h * 0.55));
        left = Math.min(left, Math.floor(w * 0.45));
        right = Math.max(right, Math.ceil(w * 0.55));

        const cw = Math.max(1, right - left + 1);
        const ch = Math.max(1, bottom - top + 1);
        const out = document.createElement("canvas");
        out.width = out.height = size;
        const octx = out.getContext("2d");
        const box = size * (1 - padding * 2);
        const scale = Math.min(box / cw, box / ch);
        const dw = cw * scale;
        const dh = ch * scale;
        octx.drawImage(src, left, top, cw, ch, (size - dw) / 2, (size - dh) / 2, dw, dh);
        resolve(out.toDataURL("image/png"));
      } catch (e) {
        reject(e);
      } finally {
        URL.revokeObjectURL(img.src);
      }
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
