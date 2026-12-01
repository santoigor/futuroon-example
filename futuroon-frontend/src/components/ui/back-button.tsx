"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

type BackButtonProps = {
  path?: string;
};

export function BackButton({ path }: BackButtonProps) {
  const { push, back } = useRouter();

  const redirect = () => {
    if (path) {
      push(path);
      return;
    }

    back();
  };
  return (
    <button
      onClick={redirect}
      type="button"
      className="p-2 hover:bg-gray-100 rounded-lg"
    >
      <ArrowLeft className="w-5 h-5 text-gray-600" />
    </button>
  );
}
