"use client";

import { useEffect } from "react";

export function PwaRegister() {
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Pendaftaran gagal; aplikasi tetap bisa dipakai tanpa cache offline.
    });
  }, []);
  return null;
}