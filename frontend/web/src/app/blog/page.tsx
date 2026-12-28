import { Suspense } from "react";
import BlogPage from "@/components/blog-page";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <BlogPage />
    </Suspense>
  );
}
