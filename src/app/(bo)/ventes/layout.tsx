import { SousMenu } from "@/components/SousMenu";
import { sousMenuVentes } from "@/lib/navigation";

export default function VentesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SousMenu liens={sousMenuVentes} />
      {children}
    </>
  );
}
