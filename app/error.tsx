"use client";

import { useEffect } from "react";
import { ServiceInterruption } from "@/components/ServiceInterruption";

export default function ErrorPage({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return <ServiceInterruption onRetry={unstable_retry} reference={error.digest} />;
}
