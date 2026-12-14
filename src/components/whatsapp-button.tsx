import { MessageCircle } from "lucide-react";
import { whatsappChatUrl } from "@/lib/contact";

export function WhatsAppButton() {
  return (
    <a
      href={whatsappChatUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Contact Emmex on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 items-center gap-2 rounded-full bg-[#1f9d55] px-5 text-sm font-bold text-white shadow-lg transition hover:bg-[#188447] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1f9d55]"
    >
      <MessageCircle size={20} />
      <span className="hidden sm:inline">WhatsApp us</span>
    </a>
  );
}
