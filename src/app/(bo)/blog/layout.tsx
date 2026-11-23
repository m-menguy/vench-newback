import { SousMenu } from "@/components/SousMenu";
import { sousMenuBlog } from "@/lib/navigation";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SousMenu liens={sousMenuBlog} />
      {children}
    </>
  );
}
