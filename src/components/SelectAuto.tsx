"use client";

import type { ComponentProps } from "react";

/** <select> qui soumet son formulaire (GET) dès qu'on change de valeur */
export function SelectAuto(props: ComponentProps<"select">) {
  return <select {...props} onChange={(e) => e.currentTarget.form?.requestSubmit()} />;
}
