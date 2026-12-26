"use client";

import * as React from "react";
import { BatchCard } from "@/components/batch/BatchCard";
import { apiFetch } from "@/lib/api";
import { MOCK_BATCHES } from "@/lib/mock-data";
import type { Batch } from "@/lib/types";

export function OpenBatchesSection() {
  const [batches, setBatches] = React.useState<Batch[]>(() =>
    MOCK_BATCHES.filter((b) => b.status === "open" && b.availableKg > 0).slice(0, 6)
  );

  React.useEffect(() => {
    let active = true;
    apiFetch<{ ok: boolean; batches: Batch[] }>(
      "/api/batches?status=open&available=true&limit=6"
    )
      .then((res) => {
        if (active && res.batches && res.batches.length > 0) {
          setBatches(res.batches.slice(0, 6));
        }
      })
      .catch(() => {
        // Fallback keeps homepage visual cleanly populated if server is offline
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="grid grid-cols-1 items-stretch gap-8 md:grid-cols-2 lg:grid-cols-3">
      {batches.map((batch, idx) => (
        <BatchCard key={batch._id} batch={batch} index={idx} />
      ))}
    </div>
  );
}
