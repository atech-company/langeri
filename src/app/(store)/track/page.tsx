import type { Metadata } from "next";
import { TrackOrderView } from "@/components/store/track-order-view";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Follow your Lingerie Queen order from confirmation to delivery.",
};

export default function TrackPage() {
  return <TrackOrderView />;
}
