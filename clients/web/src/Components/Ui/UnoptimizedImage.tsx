import Image, {ImageProps} from "next/image";

export default function UnoptimizedImage(props: ImageProps) {
  return (
    <Image
      {...props}
      alt={props.alt}
      unoptimized={!process.env.NEXT_PUBLIC_S3_PUBLIC_URL}
    />
  );
}
