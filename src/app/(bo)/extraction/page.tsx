import type { Metadata } from "next";

import { colonnesVentes } from "@/lib/extraction";

import { Extraction } from "./Extraction";

export const metadata: Metadata = { title: "Extraction de données" };

export default function PageExtraction() {
  return (
    <>
      <h1 className="page-title mb-8">Extraction de données</h1>
      <Extraction colonnes={Object.entries(colonnesVentes).map(([cle, c]) => ({ cle, libelle: c.libelle }))} />
    </>
  );
}
