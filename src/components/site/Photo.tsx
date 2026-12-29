import Image, { type ImageProps } from "next/image";

/**
 * A photo from the admin panel is resized for the screen. The site's own photos in public/ are ready for the web,
 * so the browser gets them as they are.
 */
export function Photo({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string }) {
	return <Image {...props} src={src} alt={alt} unoptimized={!src.startsWith("/api/media/file/")} />;
}
