import { useEffect, useState } from "react";

export function Opening() {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let mounted = true,
      done = 0;
    const images = Array.from(
      document.querySelectorAll<HTMLImageElement>(
        ".atlas-scan img,.pine-study img",
      ),
    );
    const assets = [...images.map((img) => img.decode()), document.fonts.ready];
    for (const asset of assets)
      Promise.resolve(asset)
        .catch(() => undefined)
        .then(() => {
          if (mounted) setProgress(Math.round((++done * 100) / assets.length));
        });
    return () => {
      mounted = false;
    };
  }, []);
  return (
    <span
      aria-hidden="true"
      className="print-progress"
      data-finished={progress === 100}
    >
      {String(progress).padStart(2, "0")}%
    </span>
  );
}
