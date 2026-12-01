"use client";

import { Loader2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getPendingUsers } from "@/data-access/user";
import { CoordenadoresTable } from "./coordenadores-table";

interface CoordenadoresTabsProps {
  coordenadores: Coordinator[];
}

export function CoordenadoresTabs({ coordenadores }: CoordenadoresTabsProps) {
  const [coordenadoresPendentes, setCoordenadoresPendentes] = useState<
    Coordinator[] | null
  >(null);
  const [isPending, startTransition] = useTransition();

  const handleTabChange = (value: string) => {
    if (value === "pendentes" && coordenadoresPendentes === null) {
      startTransition(async () => {
        const result = await getPendingUsers();

        if (!result.success) {
          toast.error(result.message);
          setCoordenadoresPendentes([]);
          return;
        }

        setCoordenadoresPendentes(result.data);
      });
    }
  };

  return (
    <Tabs
      defaultValue="todos"
      className="w-full"
      onValueChange={handleTabChange}
    >
      <TabsList className="mb-4">
        <TabsTrigger value="todos" className="gap-2">
          Todos
        </TabsTrigger>
        <TabsTrigger value="pendentes" className="gap-2">
          Pendentes
          {(coordenadoresPendentes?.length ?? 0) > 0 && (
            <Badge variant="destructive" className="ml-1 h-5 min-w-5 px-1.5">
              {coordenadoresPendentes?.length}
            </Badge>
          )}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="todos">
        <CoordenadoresTable coordenadores={coordenadores} />
      </TabsContent>

      <TabsContent value="pendentes">
        {isPending ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : coordenadoresPendentes !== null ? (
          <CoordenadoresTable coordenadores={coordenadoresPendentes} />
        ) : null}
      </TabsContent>
    </Tabs>
  );
}
