"use client";

import { useState, useEffect, use, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { CheckCircle2, ChevronLeft, ShieldCheck } from "lucide-react";

interface Listing {
  id: number;
  name: string;
  price: string;
  imageUrl: string | null;
  campusZone: string;
  availableTimeSlots: string[];
  sellerBkashNumber: string | null;
}

function CheckoutContent({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  const { listingId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const qty = parseInt(searchParams.get("qty") || "1");

  const [listing, setListing] = useState<Listing | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Form State
  const [selectedSlot, setSelectedSlot] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchListing() {
      try {
        const res = await fetch(`/api/listings/${listingId}`);
        if (res.ok) {
          const data = await res.json();
          setListing(data.listing);
        } else {
          setError("Failed to load listing details");
        }
      } catch (err) {
        setError("Network error");
      } finally {
        setIsLoading(false);
      }
    }
    fetchListing();
  }, [listingId]);

  if (isLoading) {
    return (
      <div className="flex justify-center min-h-[50vh] items-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="text-center py-32">
        <h3 className="font-bold text-xl mb-4">{error || "Listing not found"}</h3>
        <Link href="/feed">
          <Button variant="outline">Back to Feed</Button>
        </Link>
      </div>
    );
  }

  const subtotal = parseFloat(listing.price) * qty;
  const vat = subtotal * 0.05;
  const deliveryFee = 0; // Assuming pickup for now or free
  const total = subtotal + vat + deliveryFee;

  async function handleCheckout() {
    if (!selectedSlot || !transactionId) return;
    setIsSubmitting(true);
    setError("");

    try {
      // 1. Create the Order
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          listingId: listing.id,
          quantity: qty,
          selectedTimeSlot: selectedSlot,
          campusZone: listing.campusZone,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) throw new Error(orderData.error || "Failed to create order");

      const newOrderId = orderData.order.id;

      // 2. Submit Payment Details
      const paymentRes = await fetch(`/api/orders/${newOrderId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transactionId: transactionId.trim() }),
      });

      const paymentData = await paymentRes.json();
      if (!paymentRes.ok) throw new Error(paymentData.error || "Payment submission failed");

      // 3. Redirect to Order Status
      router.push(`/order/${newOrderId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong during checkout.");
      setIsSubmitting(false);
    }
  }

  return (
    <div className="max-w-6xl mx-auto py-8">
      {/* Header Stepper */}
      <div className="flex items-center justify-center mb-12 relative w-full max-w-2xl mx-auto">
         <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-orange-200 dark:bg-orange-950 -z-10 -translate-y-1/2"></div>
         <div className="flex w-full justify-between px-4">
            <div className="flex flex-col items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold shadow-lg">1</div>
               <span className="text-sm font-bold text-orange-900 dark:text-orange-50">Time Slot</span>
            </div>
            <div className="flex flex-col items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold shadow-lg">2</div>
               <span className="text-sm font-bold text-orange-900 dark:text-orange-50">Payment</span>
            </div>
            <div className="flex flex-col items-center gap-3">
               <div className="w-10 h-10 rounded-full bg-orange-100 dark:bg-orange-900/40 text-orange-400 flex items-center justify-center font-bold">3</div>
               <span className="text-sm font-bold text-orange-300">Review</span>
            </div>
         </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
         
         {/* Left Side: Forms */}
         <div className="flex-1 w-full space-y-10">
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-2xl font-semibold border border-red-200 dark:border-red-900">
                 {error}
              </div>
            )}

            {/* Time Slot Selection */}
            <div>
               <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight mb-6 mt-4">
                  <span className="text-orange-500">🕒</span> Select Time Slot
               </h2>
               <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                 {listing.availableTimeSlots.map((slot) => {
                   const isSelected = selectedSlot === slot;
                   return (
                     <div
                       key={slot}
                       onClick={() => setSelectedSlot(slot)}
                       className={`cursor-pointer rounded-2xl p-4 text-center transition-all border-2 ${
                         isSelected 
                           ? "border-orange-600 bg-white dark:bg-black shadow-lg shadow-orange-600/10 scale-105" 
                           : "border-transparent bg-white/60 dark:bg-white/5 hover:border-black/5 dark:hover:border-white/5"
                       }`}
                     >
                       <p className={`font-extrabold text-sm ${isSelected ? "text-orange-600 dark:text-orange-400" : "text-muted-foreground"}`}>
                         {slot}
                       </p>
                       <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-1 font-semibold">
                         {isSelected ? "Selected" : "Available"}
                       </p>
                     </div>
                   )
                 })}
               </div>
            </div>

            {/* Payment Method */}
            <div className="bg-orange-50/50 dark:bg-orange-950/20 rounded-[2.5rem] p-6 sm:p-8 border border-orange-100 dark:border-orange-900/30">
               <h2 className="flex items-center gap-2 text-2xl font-extrabold tracking-tight mb-6">
                  <span className="text-orange-500">💵</span> Payment Method
               </h2>

               <div className="bg-white dark:bg-black rounded-3xl p-6 shadow-sm border border-black/5 dark:border-white/5">
                  <div className="flex items-center justify-between mb-6">
                     <div className="flex items-center gap-3">
                        <div className="bg-pink-600 px-3 py-1.5 rounded-lg text-white font-extrabold">bKash</div>
                        <div>
                           <p className="font-bold">bKash Payment</p>
                           <p className="text-xs text-muted-foreground">Instant Merchant Pay</p>
                        </div>
                     </div>
                     <CheckCircle2 className="text-emerald-500 w-6 h-6" />
                  </div>

                  <div className="bg-muted p-5 rounded-2xl mb-6 text-sm text-muted-foreground space-y-2">
                     <p className="font-bold text-foreground">How to pay:</p>
                     <ol className="list-decimal list-inside space-y-1">
                        <li>Go to your bKash App or dial *247#</li>
                        <li>Send Money to: <span className="font-bold text-orange-600 dark:text-orange-400">{listing.sellerBkashNumber || "No number provided"}</span></li>
                        <li>Enter Amount: <span className="font-bold text-foreground">৳{total.toFixed(2)}</span></li>
                        <li>Copy the <span className="font-bold text-foreground">Transaction ID (TrxID)</span> from your SMS</li>
                     </ol>
                  </div>

                  <div className="space-y-3">
                     <Label className="font-bold text-foreground">Transaction ID (TrxID)</Label>
                     <Input 
                       placeholder="e.g. 8N7A6D5E4" 
                       className="h-14 rounded-2xl bg-muted border-transparent text-lg font-mono placeholder:font-sans uppercase"
                       value={transactionId}
                       onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
                     />
                     <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Find this 10-digit code in your confirmation SMS</p>
                  </div>
               </div>
            </div>

            <div className="flex items-center justify-between pt-4">
               <button onClick={() => router.back()} className="flex items-center gap-2 font-bold text-muted-foreground hover:text-foreground transition-colors">
                 <ChevronLeft className="w-5 h-5" /> Back to Cart
               </button>
               <Button
                 onClick={handleCheckout}
                 disabled={!selectedSlot || !transactionId || isSubmitting}
                 className="h-14 rounded-full px-10 bg-orange-600 hover:bg-orange-700 text-white font-bold text-lg shadow-xl shadow-orange-600/20 active:scale-95 transition-all disabled:opacity-50"
               >
                 {isSubmitting ? "Processing..." : "Confirm pass"}
               </Button>
            </div>
         </div>

         {/* Right Side: Order Summary */}
         <div className="w-full lg:w-[400px] shrink-0 lg:sticky lg:top-[120px]">
            <div className="bg-white dark:bg-neutral-900 rounded-[2.5rem] p-8 shadow-xl border border-black/5 dark:border-white/5">
               <h3 className="text-2xl font-extrabold tracking-tight mb-8">Order Summary</h3>

               <div className="flex gap-4 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-muted overflow-hidden shrink-0 border border-border">
                     {listing.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={listing.imageUrl} alt={listing.name} className="w-full h-full object-cover" />
                     )}
                  </div>
                  <div className="flex-1">
                     <h4 className="font-bold leading-tight">{listing.name}</h4>
                     <p className="text-sm text-muted-foreground mt-1">x{qty} • {listing.campusZone}</p>
                  </div>
                  <p className="font-bold tabular-nums">৳{(parseFloat(listing.price) * qty).toFixed(2)}</p>
               </div>

               <div className="space-y-4 mb-8 text-sm font-medium border-t border-border/50 pt-6">
                  <div className="flex justify-between text-muted-foreground">
                     <span>Subtotal</span>
                     <span>৳{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                     <span>Delivery Fee</span>
                     <span>FREE</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                     <span>Vat (5%)</span>
                     <span>৳{vat.toFixed(2)}</span>
                  </div>
               </div>

               <div className="flex justify-between items-center pt-6 border-t border-border font-extrabold text-2xl mb-8">
                  <span>Total</span>
                  <span className="text-orange-600 dark:text-orange-400 tabular-nums">৳{total.toFixed(2)}</span>
               </div>

               <div className="bg-orange-50 dark:bg-orange-900/20 rounded-2xl p-4 flex gap-3 text-orange-900 dark:text-orange-100 text-xs font-semibold">
                  <ShieldCheck className="w-5 h-5 shrink-0 text-orange-500" />
                  <p>Your transaction is secured by end-to-end encryption. CampusEats doesn&apos;t store your bKash PIN.</p>
               </div>
            </div>
         </div>
      </div>
    </div>
  );
}

export default function CheckoutPage({
  params,
}: {
  params: Promise<{ listingId: string }>;
}) {
  return (
    <Suspense fallback={
      <div className="flex justify-center min-h-[50vh] items-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500 border-t-transparent" />
      </div>
    }>
      <CheckoutContent params={params} />
    </Suspense>
  );
}
