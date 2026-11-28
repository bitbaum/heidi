"use client";

import { useEffect } from "react";
import { noteVia } from "./review-store";

/** Reads `?via=` off the link the reader opened, on whichever review page that was. Draws nothing. */
export function ViaNote() {
  useEffect(() => {
    noteVia(new URLSearchParams(window.location.search).get("via"));
  }, []);
  return null;
}
