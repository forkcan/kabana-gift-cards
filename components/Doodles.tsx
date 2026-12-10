import { SHAPES, type ShapeName } from "./kabana-shapes";

// Kabana House's own brand shapes (from a38/Guide/elements.ai). Colour them with CSS `color`.
export function Shape({
  name,
  className,
  style,
}: {
  name: ShapeName;
  className?: string;
  style?: React.CSSProperties;
}) {
  const s = SHAPES[name];
  return (
    <svg viewBox={s.viewBox} className={className} style={style} aria-hidden="true" focusable="false">
      <path d={s.d} fill="currentColor" fillRule={s.rule} />
    </svg>
  );
}
