"use client";

import type { ComponentProps } from "react";

/** Bouton d'envoi qui demande confirmation avant de soumettre son formulaire */
export function BoutonConfirmation({ message, ...props }: ComponentProps<"button"> & { message: string }) {
  return (
    <button
      type="submit"
      {...props}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
    />
  );
}
