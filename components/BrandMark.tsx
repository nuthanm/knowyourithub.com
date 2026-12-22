type BrandMarkProps = {
  className?: string;
  /** Compact wordmark only (no mark), for tight headers */
  wordmarkOnly?: boolean;
};

/** Shared with the link-preview images in lib/preview-image.tsx. */
export const BRAND_MARK_PATHS = {
  tab: "M9 1.5h7.5c1.1 0 2 .9 2 2V5h5.5A6 6 0 0 1 30 11v15a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V11a6 6 0 0 1 6-6h3V3.5c0-1.1.9-2 2-2Z",
  letter: "M11.2 10.2h2.35v7.05l5.55-7.05h2.85l-5.95 7.35 6.35 8.35h-2.9l-5.9-7.85v7.85H11.2V10.2Z",
};

/** Inline brand mark + Know Your IT Hub wordmark — navy K-tab mark + serif wordmark. */
export function BrandMark({ className, wordmarkOnly = false }: BrandMarkProps) {
  return (
    <span className={className ? `brand-mark ${className}` : "brand-mark"}>
      {!wordmarkOnly && (
        <svg
          className="brand-mark-icon"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 32 34"
          width={22}
          height={23}
          aria-hidden
        >
          <path
            fill="#0c1929"
            d={BRAND_MARK_PATHS.tab}
          />
          <path
            fill="#ffffff"
            d={BRAND_MARK_PATHS.letter}
          />
        </svg>
      )}
      <span className="brand-mark-text">Know Your IT Hub</span>
    </span>
  );
}
