"use client";

import { useEffect } from "react";
import { installSelectionUnderline } from "@/lib/selection/underline";

export function SelectionUnderline() {
  useEffect(installSelectionUnderline, []);
  return null;
}
