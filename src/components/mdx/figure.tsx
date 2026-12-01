/* eslint-disable @next/next/no-img-element -- static export with basePath-aware plain img */
import { assetPath } from '@/lib/paths';

type FigureProps = {
  src: string;
  alt: string;
  caption?: string;
  credit?: string;
  width?: number;
  height?: number;
};

/**
 * Image with caption. `alt` is required by the authoring contract; explicit
 * dimensions keep CLS at zero. Source paths are `/images/...` and are prefixed
 * with `basePath` for subpath hosting.
 */
export function Figure({ src, alt, caption, credit, width, height }: FigureProps) {
  return (
    <figure className="mdx-figure">
      <img
        src={assetPath(src)}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
      />
      {caption || credit ? (
        <figcaption>
          {caption}
          {credit ? <span className="mdx-figure-credit">{credit}</span> : null}
        </figcaption>
      ) : null}
    </figure>
  );
}