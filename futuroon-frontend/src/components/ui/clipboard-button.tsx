import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { Button } from "./button";

interface ClipboardButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  linkPath: string;
}
export default function ClipboardButton({
  linkPath,
  ...props
}: ClipboardButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(linkPath);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch (error) {
      console.error("Erro ao copiar link:", error);
    }
  };

  return (
    <Button
      type="button"
      size="sm"
      className="px-3"
      onClick={handleCopyLink}
      disabled={copied}
      {...props}
    >
      <span className="sr-only">Copiar</span>
      {copied ? (
        <Check className="h-4 w-4 text-green-600" />
      ) : (
        <Copy className="h-4 w-4" />
      )}
    </Button>
  );
}
