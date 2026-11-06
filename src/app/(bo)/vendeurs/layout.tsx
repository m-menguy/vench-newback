import { SousMenu } from "@/components/SousMenu";
import { sousMenuVendeurs } from "@/lib/navigation";

export default function VendeursLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SousMenu liens={sousMenuVendeurs} />
      {children}
    </>
  );
}
