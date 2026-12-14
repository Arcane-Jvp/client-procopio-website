import { Pause, Play } from "lucide-react";
import { useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import "./Strip.css";

const LABELS = ["Designer", "Freelancer"];
const LABEL_CLASS = "inline-block text-on-accent text-[13px] md:text-lg px-5.5 whitespace-nowrap";
const SPEED = 80;

function StripLabels({ repeats = 1 }: { repeats?: number }) {
  return Array.from({ length: repeats }, (_, index) => LABELS.map((label) => (
    <span key={`${index}-${label}`} className={LABEL_CLASS}>{label}</span>
  )));
}

export default function Strip() {
  const [paused, setPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState({ repeats: 2, distance: 0, height: 0 });

  useLayoutEffect(() => {
    const container = containerRef.current;
    const measure = measureRef.current;
    if (!container || !measure) return;

    const update = () => {
      const groupWidth = measure.scrollWidth;
      if (!groupWidth) return;
      const bounds = container.getBoundingClientRect();
      const repeats = Math.ceil(Math.round(bounds.width) / groupWidth) + 1;
      const next = { repeats, distance: groupWidth * repeats, height: Math.ceil(bounds.height) };
      setGeometry((current) => current.repeats === next.repeats
        && current.distance === next.distance && current.height === next.height ? current : next);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    observer.observe(measure);
    return () => observer.disconnect();
  }, []);

  const trackStyle = {
    "--marquee-duration": geometry.distance ? `${Math.max(6, Math.round(geometry.distance / SPEED * 10) / 10)}s` : "14s",
    "--marquee-distance": `${geometry.distance}px`,
  } as CSSProperties;

  return (
    <div className="relative w-full overflow-hidden my-3 md:my-8" style={{ height: geometry.height || undefined }}>
      <div className="w-full bg-accent font-title py-2 md:py-3.5 strip-tilt strip-expand" ref={containerRef} role="presentation">
        <p className="sr-only">{LABELS.join(", ")}</p>
        <div className="invisible absolute h-0 overflow-hidden" aria-hidden="true">
          <div ref={measureRef} className="flex items-center"><StripLabels /></div>
        </div>
        <div className="overflow-hidden" aria-hidden="true">
          <div className={`strip-track flex items-center ${paused ? "strip-paused" : ""}`} style={trackStyle}>
            <div className="flex items-center"><StripLabels repeats={geometry.repeats} /></div>
            <div className="flex items-center"><StripLabels repeats={geometry.repeats} /></div>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((current) => !current)}
        aria-label={paused ? "Retomar animação da faixa" : "Pausar animação da faixa"}
        className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded bg-accent/95 text-on-accent focus-visible:outline-2 focus-visible:outline-offset-[-2px] motion-reduce:hidden"
      >
        {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
      </button>
    </div>
  );
}
