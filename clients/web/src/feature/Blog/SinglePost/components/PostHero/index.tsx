import {htmlToText} from "html-to-text";
import PostCategories from "../PostCategories";
import {H1} from "@/Components/Ui/typography/typography";
import type {Post} from "@/feature/Blog/SinglePost/types";
import UnoptimizedImage from "@/Components/Ui/UnoptimizedImage";

type PostHeroProps = Pick<Post, "title" | "excerpt" | "categories"> & {
  image?: {
    src: string;
    alt: string;
  };
};

export default function PostHero(
  {
    title,
    excerpt,
    categories,
    image,
  }: PostHeroProps
) {
  return (
    <header className="container my-4 space-y-6">
      <div className="mx-auto max-w-4xl space-y-5">
        <PostCategories categories={categories}/>

        <H1 dir="rtl" className="text-right">
          {title}
        </H1>

        {excerpt && (
          <p dir="rtl" className="text-right">
            {htmlToText(excerpt)}
          </p>
        )}
      </div>

      {image && (
        <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-4xl">
          <UnoptimizedImage
            src={image.src}
            alt={image.alt}
            width={1600}
            height={900}
            loading="eager"
            sizes="100vw"
            className="block h-auto max-h-[70vh] w-full rounded-4xl object-contain"
          />
        </div>
      )}
    </header>
  );
}
