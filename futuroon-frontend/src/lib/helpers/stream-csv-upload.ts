import Papa, { type ParseStepResult } from "papaparse";

type CsvRawRow = Record<string, unknown>;

type ValidationResult<T> =
  | { valid: true; data: T }
  | { valid: false; reason: string };

interface BatchError {
  batchNumber: number;
  message: string;
}

interface CsvUploadProgress {
  progress: number;
  processedRows: number;
  validRows: number;
  invalidRows: number;
  uploadedRows: number;
}

interface CsvUploadSummary {
  processedRows: number;
  validRows: number;
  invalidRows: number;
  uploadedRows: number;
  failedBatches: BatchError[];
}

interface StreamCsvUploadOptions<T> {
  file: File;
  batchSize?: number;
  sanitizeRow: (row: CsvRawRow) => ValidationResult<T>;
  uploadBatch: (batch: T[]) => Promise<void>;
  onProgress?: (progress: CsvUploadProgress) => void;
  onBatchError?: (error: BatchError) => void;
}

export interface InterestedCsvStudent {
  name: string;
  email: string;
  phone: string;
  courseName: string;
  age: number;
}

const normalizeCsvHeader = (value: string): string => {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/gi, "")
    .toLowerCase();
};

const CSV_HEADER_ALIASES = {
  name: ["name", "nome", "nomecompleto", "Nome completo:"],
  email: [
    "email",
    "nomedeusuario",
    "nomedeusuário",
    "username",
    "Nome de usuário",
  ],
  phone: ["phone", "telefone", "telefoneparacontatosomentenumeros21xxxxxxxxx"],
  courseName: [
    "courseName",
    "curso",
    "qualquaiscursosvocêdesejafazer",
    "Qual(quais) curso(s) você deseja fazer?",
  ],
  age: ["age", "idade", "Idade (somente números):"],
} as const;

const pickFirstValueByAliases = (
  normalizedRow: Record<string, string>,
  aliases: readonly string[],
): string => {
  for (const alias of aliases) {
    const normalizedAlias = normalizeCsvHeader(alias);

    if (normalizedRow[normalizedAlias]) {
      return normalizedRow[normalizedAlias];
    }
  }

  return "";
};

const sanitizeAge = (value: string): number => {
  const digitsOnly = value.replace(/\D/g, "");

  if (!digitsOnly) {
    return Number.NaN;
  }

  return Number.parseInt(digitsOnly, 10);
};

const REQUIRED_INTERESTED_FIELDS: Array<keyof InterestedCsvStudent> = [
  "name",
  "email",
  "phone",
  "courseName",
  "age",
];

export function sanitizeInterestedStudentRow(
  row: CsvRawRow,
): ValidationResult<InterestedCsvStudent> {
  const normalized = Object.entries(row).reduce<Record<string, string>>(
    (acc, [rawKey, rawValue]) => {
      const key = normalizeCsvHeader(rawKey.trim());
      const value = typeof rawValue === "string" ? rawValue.trim() : "";

      if (key) {
        acc[key] = value;
      }

      return acc;
    },
    {},
  );

  const cleanedStudent: InterestedCsvStudent = {
    name: pickFirstValueByAliases(normalized, CSV_HEADER_ALIASES.name),
    email: pickFirstValueByAliases(normalized, CSV_HEADER_ALIASES.email),
    phone: pickFirstValueByAliases(normalized, CSV_HEADER_ALIASES.phone),
    courseName: pickFirstValueByAliases(
      normalized,
      CSV_HEADER_ALIASES.courseName,
    ),
    age: sanitizeAge(
      pickFirstValueByAliases(normalized, CSV_HEADER_ALIASES.age),
    ),
  };

  for (const field of REQUIRED_INTERESTED_FIELDS) {
    if (
      field === "age"
        ? !Number.isFinite(cleanedStudent.age)
        : !cleanedStudent[field]
    ) {
      return {
        valid: false,
        reason: `Campo obrigatório ausente: ${field}`,
      };
    }
  }

  return { valid: true, data: cleanedStudent };
}

export async function streamCsvUploadInBatches<T>(
  options: StreamCsvUploadOptions<T>,
): Promise<CsvUploadSummary> {
  const {
    file,
    sanitizeRow,
    uploadBatch,
    onProgress,
    onBatchError,
    batchSize = 100,
  } = options;

  const summary: CsvUploadSummary = {
    processedRows: 0,
    validRows: 0,
    invalidRows: 0,
    uploadedRows: 0,
    failedBatches: [],
  };

  let currentBatch: T[] = [];
  let currentBatchNumber = 0;
  let uploadQueue = Promise.resolve();

  const emitProgress = (cursor = 0): void => {
    const progress = file.size
      ? Math.min(100, Math.round((cursor / file.size) * 100))
      : 0;

    onProgress?.({
      progress,
      processedRows: summary.processedRows,
      validRows: summary.validRows,
      invalidRows: summary.invalidRows,
      uploadedRows: summary.uploadedRows,
    });
  };

  const flushBatch = async (): Promise<void> => {
    if (!currentBatch.length) return;

    currentBatchNumber += 1;
    const batchToUpload = currentBatch;
    currentBatch = [];

    try {
      await uploadBatch(batchToUpload);
      summary.uploadedRows += batchToUpload.length;
    } catch (error) {
      const batchError: BatchError = {
        batchNumber: currentBatchNumber,
        message:
          error instanceof Error
            ? error.message
            : "Erro de rede ao enviar lote",
      };
      summary.failedBatches.push(batchError);
      onBatchError?.(batchError);
    }
  };

  const enqueueBatchUpload = (): void => {
    uploadQueue = uploadQueue.then(async () => {
      await flushBatch();
    });
  };

  return await new Promise<CsvUploadSummary>((resolve, reject) => {
    Papa.parse<CsvRawRow>(file, {
      worker: true,
      header: true,
      skipEmptyLines: true,
      step: (result: ParseStepResult<CsvRawRow>): void => {
        summary.processedRows += 1;
        const validation = sanitizeRow(result.data ?? {});

        if (validation.valid) {
          summary.validRows += 1;
          currentBatch.push(validation.data);

          if (currentBatch.length >= batchSize) {
            enqueueBatchUpload();
          }
        } else {
          summary.invalidRows += 1;
        }

        emitProgress(result.meta.cursor);
      },
      complete: (): void => {
        (async () => {
          if (currentBatch.length > 0) {
            enqueueBatchUpload();
          }

          await uploadQueue;
          onProgress?.({
            progress: 100,
            processedRows: summary.processedRows,
            validRows: summary.validRows,
            invalidRows: summary.invalidRows,
            uploadedRows: summary.uploadedRows,
          });
          resolve(summary);
        })().catch(reject);
      },
      error: (error: Error): void => {
        reject(error);
      },
    });
  });
}
