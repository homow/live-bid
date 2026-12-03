"use client";

import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, FileText } from "lucide-react";
import FeaturedPost from "../FeaturedPost";
import PostCard from "../PostCard";
import type { ArchivePostView } from "../../types";

interface PostGridProps {
  posts: ArchivePostView[];
  total: number;
}

export default function PostGrid({ posts, total }: PostGridProps) {
  const shouldReduceMotion = useReducedMotion();
  const featuredPost = posts[0];
  const remainingPosts = posts.slice(1);

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: shouldReduceMotion ? 0 : 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 22,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.55,
        ease: [0.22, 1, 0.36, 1] as const,
      },
    },
  };

  if (!posts.length) {
    return (
      <div className="flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-[#1b202c]/60 px-6 text-center">
        <span className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-300">
          <FileText size={28} />
        </span>
        <h2 className="text-lg font-bold text-white">
          هنوز مقاله ای منتشر نشده
        </h2>
        <p className="mt-2 text-sm text-[#77819e]">
          به زودی مطالب جدیدی اینجا قرار می گیره.
        </p>
      </div>
    );
  }

  return (
    <div id="articles" className="scroll-mt-8 space-y-10">
      {featuredPost && (
        <motion.div
          variants={itemVariants}
          initial="hidden"
          animate="visible"
        >
          <FeaturedPost post={featuredPost} />
        </motion.div>
      )}

      {remainingPosts.length > 0 && (
        <section>
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-indigo-300">
                <BookOpen size={14} />
                <span>برای خواندن</span>
              </div>
              <h2 className="text-xl font-bold text-white sm:text-2xl">
                آخرین مقاله ها
              </h2>
            </div>

            <span className="rounded-full border border-white/[0.07] bg-[#1b202c] px-3 py-1.5 text-xs text-[#a1a7b8]">
              {total.toLocaleString("fa-IR")} مقاله
            </span>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
          >
            {remainingPosts.map((post) => (
              <motion.div
                key={post.databaseId}
                variants={itemVariants}
                whileHover={
                  shouldReduceMotion ? undefined : { y: -5 }
                }
                transition={{ duration: 0.25 }}
                className="h-full"
              >
                <PostCard post={post} />
              </motion.div>
            ))}
          </motion.div>
        </section>
      )}
    </div>
  );
}
