"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

type RazorpayBuyNowProps = {
  name: string;
  email: string;
  className?: string;
  style?: React.CSSProperties;
  labels?: {
    idle?: string;
    loading?: string;
    error?: string;
  };
};

function loadRazorpayScript() {
  return new Promise<boolean>((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function RazorpayBuyNow({
  name,
  email,
  className,
  style,
  labels,
}: RazorpayBuyNowProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [locale, setLocale] = useState("en");

  useEffect(() => {
    const segment = pathname?.split("/")[1];
    setLocale(segment === "gu" ? "gu" : "en");
  }, [pathname]);

  async function handleCheckout() {
    setStatus("loading");

    const scriptLoaded = await loadRazorpayScript();
    if (!scriptLoaded) {
      setStatus("error");
      return;
    }

    try {
      const response = await fetch("/api/payment/create-order", {
        method: "POST",
      });
      const payload = await response.json();

      if (!response.ok) {
        setStatus("error");
        return;
      }

      const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!keyId || !window.Razorpay) {
        setStatus("error");
        return;
      }

      const options = {
        key: keyId,
        amount: payload.amount,
        currency: "INR",
        order_id: payload.orderId,
        name: "The Focused Reader",
        description: "Ebook purchase",
        prefill: {
          name,
          email,
        },
        theme: {
          color: "#0f172a",
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
                name,
                email,
                locale,
              }),
            });

            if (!verifyRes.ok) {
              setStatus("error");
              return;
            }

            setStatus("idle");
            router.push(`/payment/success?orderId=${response.razorpay_order_id}`);
          } catch (error) {
            setStatus("error");
          }
        },
        modal: {
          ondismiss: () => setStatus("idle"),
        },
      };

      const razorpay = new window.Razorpay(options);
      if (typeof (razorpay as any).on === "function") {
        (razorpay as any).on("payment.failed", () => {
          setStatus("error");
        });
      }
      razorpay.open();
      setStatus("idle");
    } catch (error) {
      setStatus("error");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCheckout}
      disabled={status === "loading"}
      className={className}
      style={style}
    >
      {status === "loading"
        ? labels?.loading || "Opening checkout..."
        : status === "error"
        ? labels?.error || "Try again"
        : labels?.idle || "Buy now"}
    </button>
  );
}
