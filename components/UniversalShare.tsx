"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Share2,
  Copy,
  Check,
  Facebook,
  Twitter,
  Linkedin,
  MessageCircle,
} from "lucide-react";

interface ShareProps {
  url: string;
  title?: string;
}

export default function UniversalShare({ url, title = "Check this out!" }: ShareProps) {
  const [copied, setCopied] = useState(false);

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(title);

  const copyToClipboard = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      await navigator.share({
        title,
        text: title,
        url,
      });
    }
  };

  return (
    <div className="flex items-center gap-4 mt-4">

      {/* Native Share Button */}
      <button
        onClick={handleNativeShare}
        className="p-2 bg-brand-secondary/20 rounded-lg hover:bg-brand-primary/40 transition"
      >
        <Share2 className="w-5 h-5 text-brand-accent" />
      </button>

      {/* WhatsApp */}
      <Link
        href={`https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`}
        target="_blank"
        className="p-2 bg-green-500/20 rounded-lg hover:bg-green-500/30 transition"
      >
        <MessageCircle className="w-5 h-5 text-green-400" />
      </Link>

      {/* Facebook */}
      <Link
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        className="p-2 bg-blue-600/20 rounded-lg hover:bg-blue-600/30 transition"
      >
        <Facebook className="w-5 h-5 text-blue-500" />
      </Link>

      {/* Twitter */}
      <Link
        href={`https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`}
        target="_blank"
        className="p-2 bg-sky-500/20 rounded-lg hover:bg-sky-500/30 transition"
      >
        <Twitter className="w-5 h-5 text-sky-400" />
      </Link>

      {/* LinkedIn */}
      <Link
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        className="p-2 bg-blue-800/20 rounded-lg hover:bg-blue-800/30 transition"
      >
        <Linkedin className="w-5 h-5 text-blue-700" />
      </Link>

      {/* Copy Link */}
      <button
        onClick={copyToClipboard}
        className="p-2 bg-brand-secondary rounded-lg hover:bg-brand-primary/40 transition flex items-center"
      >
        {copied ? (
          <Check className="text-green-400 w-5 h-5" />
        ) : (
          <Copy className="text-brand-accent w-5 h-5" />
        )}
      </button>
    </div>
  );
}
