"use client";

import { useEffect } from "react";
import { useStore } from "@/components/store/StoreProvider";

export function ClearCartOnMount() {
  const { clear, ready } = useStore();
  useEffect(() => {
    if (ready) clear();
  }, [ready, clear]);
  return null;
}
