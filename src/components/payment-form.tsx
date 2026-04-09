"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface PaymentFormProps {
  orderId: number;
  totalAmount: string;
  sellerBkashNumber: string;
  onSuccess: () => void;
}

export function PaymentForm({ orderId, totalAmount, sellerBkashNumber, onSuccess }: PaymentFormProps) {
  const [transactionId, setTransactionId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/orders/${orderId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: transactionId.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Payment submission failed");
      }

      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="rounded-xl border bg-card p-5 space-y-4">
      <div className="space-y-1">
        <h3 className="font-semibold flex items-center gap-2">
          💳 Submit bKash Payment
        </h3>
        <p className="text-sm text-muted-foreground">
          Send <span className="font-bold text-foreground">৳{totalAmount}</span> via bKash, then enter the transaction ID below.
        </p>
      </div>

      {/* bKash Instructions */}
      <div className="rounded-lg bg-pink-50 dark:bg-pink-950/20 border border-pink-200 dark:border-pink-800 p-3 space-y-2">
        <p className="text-xs font-semibold text-pink-700 dark:text-pink-400">
          📱 How to pay with bKash:
        </p>
        <ol className="text-xs text-pink-600 dark:text-pink-400 space-y-1 list-decimal list-inside">
          <li>Open bKash app → Send Money</li>
          <li>
            Send ৳{totalAmount} to <span className="font-bold">{sellerBkashNumber}</span>
          </li>
          <li>Copy the Transaction ID from the confirmation</li>
          <li>Paste it below and submit</li>
        </ol>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 p-3 text-sm text-red-600 dark:text-red-400">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="txn-id">bKash Transaction ID</Label>
          <Input
            id="txn-id"
            placeholder="e.g. TXN12345ABCDE"
            value={transactionId}
            onChange={(e) => {
              setTransactionId(e.target.value);
              setError("");
            }}
            disabled={isLoading}
          />
        </div>
        <Button
          type="submit"
          disabled={isLoading || transactionId.trim().length < 5}
          className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white shadow-lg shadow-pink-500/25"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              Submitting...
            </span>
          ) : (
            "Submit Payment"
          )}
        </Button>
      </form>
    </div>
  );
}
