import Image, { type ImageProps } from "next/image";

/** next/image for addresses typed into the dashboard. Hosts we haven't set up load as they are. */
export default function Photo({ src, alt, ...props }: Omit<ImageProps, "src"> & { src: string | null }) {
  if (!src || !/^(https?:\/\/|\/(?!\/))/.test(src)) return null;
  const known = src.startsWith("/") || src.startsWith("https://res.cloudinary.com/");
  return <Image src={src} alt={alt} unoptimized={!known} {...props} />;
}
