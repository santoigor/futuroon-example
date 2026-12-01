"use client";

import { FileJson, Loader2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "react-toastify";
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
import { createInterestedBatch } from "@/data-access/student";
import {
  type InterestedCsvStudent,
  sanitizeInterestedStudentRow,
  streamCsvUploadInBatches,
} from "@/lib/helpers/stream-csv-upload";

export function ImportStudentsModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [processedRows, setProcessedRows] = useState(0);
  const [failedBatches, setFailedBatches] = useState<number[]>([]);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setIsUploading(false);
      setUploadProgress(0);
      setProcessedRows(0);
      setFailedBatches([]);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleFileUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setProcessedRows(0);
    setFailedBatches([]);

    try {
      let hasShownBatchErrorToast = false;

      const summary = await streamCsvUploadInBatches<InterestedCsvStudent>({
        file,
        batchSize: 100,
        sanitizeRow: sanitizeInterestedStudentRow,
        uploadBatch: async (batch) => {
          const response = await createInterestedBatch(
            batch as unknown as InterestedStudent[],
          );

          if (!response.success) {
            throw new Error(response.message || "Falha na importação");
          }
        },
        onProgress: (progress) => {
          setUploadProgress(progress.progress);
          setProcessedRows(progress.processedRows);
        },
        onBatchError: ({ batchNumber }) => {
          setFailedBatches((previous) => [...previous, batchNumber]);

          if (!hasShownBatchErrorToast) {
            hasShownBatchErrorToast = true;

            toast.error(
              "Ocorreram erros de rede ao enviar lotes. A importação será finalizada com os dados disponíveis.",
            );
          }
        },
      });

      if (summary.failedBatches.length > 0 && summary.uploadedRows === 0) {
        toast.error(
          "Nenhum aluno foi salvo. Verifique os dados e tente novamente.",
        );
        return;
      }

      if (summary.uploadedRows === 0) {
        toast.error(
          `Nenhum aluno foi salvo. ${summary.invalidRows} linha(s) inválida(s). Verifique se o CSV possui coluna de email válida.`,
        );
        return;
      }

      if (summary.failedBatches.length > 0) {
        toast.error(
          `Importação concluída com falhas. Alguns lotes falharam (${summary.failedBatches.length}). Registros importados: ${summary.uploadedRows}.`,
        );
      } else {
        toast.success(`Alunos importados: ${summary.uploadedRows}.`);
      }

      setIsOpen(false);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch (error) {
      console.error(error);
      toast.error("Verifique o formato do arquivo CSV e tente novamente.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Upload className="h-4 w-4" /> Importar CSV
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-106.25">
        <DialogHeader>
          <DialogTitle>Importar Alunos para Turma</DialogTitle>
          <DialogDescription>
            Faça upload de um CSV com colunas válidas de nome, email e telefone.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <label
            htmlFor="student-csv-upload"
            className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 hover:bg-accent/50 transition-colors cursor-pointer relative"
          >
            <Input
              id="student-csv-upload"
              type="file"
              accept=".csv"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleFileUpload}
              disabled={isUploading}
              ref={inputRef}
            />

            {isUploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">
                  Processando arquivo...
                </p>
                <p className="text-xs text-muted-foreground">
                  {uploadProgress}% ({processedRows} linhas lidas)
                </p>
                {failedBatches.length > 0 ? (
                  <p className="text-xs text-destructive">
                    Falha em lotes: {failedBatches.join(", ")}
                  </p>
                ) : null}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2 text-center">
                <FileJson className="h-10 w-10 text-muted-foreground" />
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    Clique para subir ou arraste o CSV
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Colunas esperadas: Carimbo de data/hora, Nome de usuário,
                    Nome completo:, Telefone para contato (somente números
                    21XXXXXXXXX):, Idade (somente números), Qual(quais) curso(s)
                    você deseja fazer?
                  </p>
                </div>
              </div>
            )}
          </label>
        </div>
      </DialogContent>
    </Dialog>
  );
}
