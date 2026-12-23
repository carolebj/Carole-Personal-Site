import { useState, type ComponentPropsWithoutRef } from "react";

type ImageProps = ComponentPropsWithoutRef<"img">;

/** Reset on source changes without wrapping or moving the native lazy-load target. */
export function MediaImage(props: ImageProps) {
  return <DecodedImage key={props.src} {...props} />;
}

function DecodedImage({ src, alt, className, style, onLoad, onError, ...props }: ImageProps) {
  const [state, setState] = useState<"pending" | "ready" | "failed">("pending");
  if (!src || state === "failed") {
    return <span role={alt ? "img" : undefined} aria-label={alt || undefined}
      aria-hidden={props["aria-hidden"] ?? !alt} className={className} style={style}
      data-media-placeholder="" />;
  }
  return <img {...props} src={src} alt={alt} style={style} className={className}
    data-media-placeholder={!import.meta.env.SSR && state === "pending" ? "" : undefined}
    onLoad={(event) => {
      const image = event.currentTarget;
      const reveal = () => setState(image.naturalWidth ? "ready" : "failed");
      if (image.decode) void image.decode().then(reveal, reveal);
      else reveal();
      onLoad?.(event);
    }}
    onError={(event) => {
      setState("failed");
      onError?.(event);
    }}
  />;
}
