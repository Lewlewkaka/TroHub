import { useState } from "react";

export default function useRoomShare() {
  const [copiedLink, setCopiedLink] = useState(false);

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2500);
      } else {
        alert("Đã sao chép liên kết phòng!");
      }
    } catch {
      alert("Đã sao chép liên kết phòng!");
    }
  };

  return { copiedLink, handleShare };
}
