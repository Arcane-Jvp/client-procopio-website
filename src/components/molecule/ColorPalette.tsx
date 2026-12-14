import { useMemo } from "react";
import {
  getContrastingTextColor,
  parseColorToRGB,
  rgbToCmyk,
  formatRGB,
  formatCMYK,
} from "@/utils/colorConversion";

interface ColorItem {
  originalColor: string;
  textColor: string;
  rgb: ReturnType<typeof parseColorToRGB>;
  cmyk: ReturnType<typeof rgbToCmyk> | null;
}

interface ColorPaletteProps {
  colors?: string[];
}

function computeColorData(colors: string[]): ColorItem[] {
  return colors.map((color) => {
    const textColor = getContrastingTextColor(color);
    const rgb = parseColorToRGB(color);
    const cmyk = rgb ? rgbToCmyk(rgb.r, rgb.g, rgb.b) : null;

    return {
      originalColor: color,
      textColor,
      rgb,
      cmyk,
    };
  });
}

export default function ColorPalette({ colors }: ColorPaletteProps) {
  const colorData = useMemo(
    () =>
      Array.isArray(colors) && colors.length > 0
        ? computeColorData(colors)
        : [],
    [colors],
  );

  if (colorData.length === 0) return null;

  return (
    <div
      role="region"
      aria-labelledby="palette-heading"
      className="bg-foreground rounded-md md:rounded-xl overflow-hidden flex-1 pb-2 md:pb-5 flex items-stretch flex-col"
    >
      <h2
        id="palette-heading"
        className="font-title text-lg md:text-2xl xl:text-3xl px-3 py-2 md:p-4 xl:p-6"
      >
        Paleta de cores
      </h2>

      <div className="flex aspect-4/3 items-stretch md:aspect-auto md:flex-1">
        {colorData.map(({ originalColor, textColor, rgb, cmyk }, index) => (
          <div
            key={`${originalColor}-${index}`}
            className="flex min-w-0 flex-1 min-h-24 flex-col justify-end font-mono text-[10px] tabular-nums md:min-h-40 md:text-xs xl:text-sm pb-2 px-0.5 md:px-2 wrap-anywhere"
            style={{ backgroundColor: originalColor }}
            title={originalColor}
          >
            <p style={{ color: textColor }}>{originalColor}</p>
            {rgb && <p className="hidden md:block" style={{ color: textColor }}>{formatRGB(rgb)}</p>}
            {cmyk && <p className="hidden md:block" style={{ color: textColor }}>{formatCMYK(cmyk)}</p>}
          </div>
        ))}
      </div>
      <details className="mx-3 text-sm md:hidden">
        <summary className="cursor-pointer min-h-11 content-center focus-visible:outline-2 focus-visible:outline-offset-2">Ver valores RGB e CMYK</summary>
        <ul className="px-1 pb-2 space-y-1">
          {colorData.map(({ originalColor, rgb, cmyk }, index) => (
            <li key={`${originalColor}-details-${index}`}>
              <span className="font-semibold">{originalColor}</span>
              {rgb && ` · ${formatRGB(rgb)}`}
              {cmyk && ` · ${formatCMYK(cmyk)}`}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
