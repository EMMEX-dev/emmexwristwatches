"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { OrderTimeline } from "@/components/order-timeline";

type Props = {
  orderId: string;
  initialStatus: string;
  createdAt: string;
  updatedAt: string;
  showLastUpdated?: boolean;
};

export function OrderRealtime(props: Props) {
  const [status, setStatus] = useState(props.initialStatus);
  const [updatedAt, setUpdatedAt] = useState(props.updatedAt);

  useEffect(() => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return;
    }

    const supabase = createClient();
    const channel = supabase
      .channel(`order-${props.orderId}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${props.orderId}`,
        },
        (payload) => {
          const order = payload.new as { delivery_status: string; updated_at: string };
          setStatus(order.delivery_status);
          setUpdatedAt(order.updated_at);
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [props.orderId]);

  return (
    <OrderTimeline
      status={status}
      createdAt={props.createdAt}
      updatedAt={updatedAt}
      showLastUpdated={props.showLastUpdated}
    />
  );
}
