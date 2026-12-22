"use client";

import { useEffect } from "react";
import { ServiceInterruption } from "@/components/ServiceInterruption";
import { fontVariables } from "./fonts";
import "./globals.css";

export default function GlobalError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={`${fontVariables} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <ServiceInterruption onRetry={unstable_retry} reference={error.digest} />
      </body>
    </html>
  );
}
