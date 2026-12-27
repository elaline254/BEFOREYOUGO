import type { Metadata } from "next";
import { FeatureNotice } from "@/components/feature-notice";

export const metadata: Metadata = { title: "Messages" };

export default function MessagesPage() {
  return <FeatureNotice eyebrow="Buyer and seller communication" title="Listing-linked messages come next." description="The MVP will support private one-to-one text conversations linked to a listing. A user will need an account to start a conversation. Phone numbers will remain private by default; calls and group chats are out of scope for the first release." />;
}
