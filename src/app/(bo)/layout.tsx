import { Header } from "@/components/Header";

export default function BackOfficeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main id="contenu" className="container-bo flex-1 pt-8 pb-16">
        {children}
      </main>
    </>
  );
}
