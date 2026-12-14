"use client";

import { Minus, Plus } from "lucide-react";
import { useEffect, useState } from "react";

export function QuantitySelector({
  max,
  disabled,
  onChange,
}: {
  max: number;
  disabled?: boolean;
  onChange?: (quantity: number) => void;
}) {
  const [quantity, setQuantity] = useState(1);
  const safeMax = Math.max(1, max);
  useEffect(() => {
    onChange?.(quantity);
  }, [quantity, onChange]);

  return (
    <div>
      <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em]">Quantity</p>
      <div className="flex h-12 w-[150px] items-center border border-line">
        <button
          type="button"
          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
          disabled={disabled || quantity <= 1}
          className="flex h-full w-12 items-center justify-center disabled:text-zinc-300"
          aria-label="Decrease quantity"
        >
          <Minus size={16} />
        </button>
        <input
          name="quantity"
          value={quantity}
          readOnly
          className="h-full w-[54px] border-x border-line text-center outline-none"
          aria-label="Selected quantity"
        />
        <button
          type="button"
          onClick={() => setQuantity((value) => Math.min(safeMax, value + 1))}
          disabled={disabled || quantity >= safeMax}
          className="flex h-full w-12 items-center justify-center disabled:text-zinc-300"
          aria-label="Increase quantity"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}
