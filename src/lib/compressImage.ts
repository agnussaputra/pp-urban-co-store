export function compressImageFile(
  file: File,
  onDone: (dataUrl: string) => void,
  maxWidth = 1200,
  quality = 0.8
) {
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result !== 'string') return;
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, w, h);
        onDone(canvas.toDataURL('image/jpeg', quality));
      } else {
        onDone(reader.result as string);
      }
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}
