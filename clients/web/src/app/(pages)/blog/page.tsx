import Link from "next/link";
import Archive from "@/featuer/Blog/Archive";

export default function BlogPage() {
  return (
    <main>
      <Archive/>

      <h1>Live Bid Blog</h1>

      <Link
        href='/blog/rtx'
      >
        RTX 5090
      </Link>
    </main>
  );
}
