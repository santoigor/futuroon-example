"use client";

import { Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import ClipboardButton from "./clipboard-button";

interface CopyLinkButtonProps {
  linkPath: string;
  title: string;
  description: string;
  buttonText?: string;
  buttonVariant?: "default" | "outline" | "ghost" | "outlinePrimary";
  buttonSize?: "default" | "sm" | "lg";
  buttonClassName?: string;
}

export function CopyLinkButton({
  linkPath,
  title,
  description,
  buttonText = "Gerar Link",
  buttonVariant = "outlinePrimary",
  buttonSize = "sm",
  buttonClassName = "",
}: CopyLinkButtonProps) {
  const generateLink = () => {
    if (typeof window !== "undefined") {
      const baseUrl = window.location.origin;
      const fullLink = `${baseUrl}${linkPath}`;

      return fullLink;
    }

    return "";
  };

  const link = generateLink();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          variant={buttonVariant}
          size={buttonSize}
          className={buttonClassName}
        >
          <LinkIcon className="h-4 w-4 mr-2" />
          {buttonText}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <div className="flex items-center space-x-2">
          <div className="grid flex-1 gap-2">
            <Label htmlFor="link" className="sr-only">
              Link
            </Label>
            <Input
              id="link"
              value={link}
              readOnly
              className="font-mono text-sm"
            />
          </div>

          <ClipboardButton linkPath={link} />
        </div>

        <p className="text-xs text-muted-foreground">
          Compartilhe este link para que as pessoas possam se cadastrar.
        </p>
      </DialogContent>
    </Dialog>
  );
}
