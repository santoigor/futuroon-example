"use client";

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Award,
  Calendar,
  Check,
  ChevronsUpDown,
  Download,
  FileCheck,
  FileText,
  Loader2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import {
  getMonthlyClassReport,
  getStudentCertificateReport,
} from "@/data-access/reports";
import { formatDate } from "@/lib/helpers/format-date";
import { getErrorMessage } from "@/lib/helpers/get-error-message";
import { cn } from "@/lib/utils";

interface CoordinatorReportsPageProps {
  classes: SchoolClass[];
  students: StudentLookup[];
}

interface SearchableOption {
  value: string;
  label: string;
}

type JsPdfWithAutoTable = jsPDF & { lastAutoTable?: { finalY: number } };

type GeneratingType = "monthly" | "conclusion" | "enrollment";

const COLORS = {
  primaryAzul: [0, 51, 102],
  secondaryLaranja: [255, 102, 0],
  textMain: [51, 51, 51],
  textLight: [255, 255, 255],
  bgLight: [245, 247, 250],
} satisfies Record<string, [number, number, number]>;

const MARGIN = { top: 20, right: 15, bottom: 20, left: 15 };
const PAGE_WIDTH = 210;

function getStudentStatusLabel(status: StudentStatus) {
  const statusMap: Record<StudentStatus, string> = {
    INTERESSADO: "Interessado",
    MATRICULADO: "Matriculado",
    FORMADO: "Formado",
    NAO_MATRICULADO: "Nao matriculado",
    EVADIDO: "Evadido",
  };

  return statusMap[status] ?? status;
}

function getClassStatusLabel(status: string) {
  const statusMap: Record<string, string> = {
    ATIVA: "Ativa",
    PLANEJADA: "Planejada",
    EM_ANDAMENTO: "Em andamento",
    CONCLUIDA: "Concluida",
    CANCELADA: "Cancelada",
  };

  return statusMap[status] ?? status;
}

function getEnrollmentStatusLabel(status: string) {
  const statusMap: Record<string, string> = {
    ATIVO: "Ativo",
    INATIVO: "Inativo",
    TRANCADO: "Trancado",
  };

  return statusMap[status] ?? status;
}

function formatMonthYear(monthYear: string) {
  if (!monthYear) {
    return "Periodo nao informado";
  }

  const date = new Date(`${monthYear}-01T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Periodo invalido";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(date);
}

function formatDateTime(date: Date) {
  if (Number.isNaN(date.getTime())) {
    return "Data indisponivel";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(date);
}

function getMonthParts(monthYear: string) {
  const [year, month] = monthYear.split("-");
  return { year, month };
}

function setFontBold(doc: jsPDF, size = 11, color = COLORS.primaryAzul) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(size);
  doc.setTextColor(color[0], color[1], color[2]);
}

function setFontNormal(doc: jsPDF, size = 10, color = COLORS.textMain) {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(size);
  doc.setTextColor(color[0], color[1], color[2]);
}

function addPdfFooter(doc: jsPDF, footerLabel: string) {
  const totalPages = doc.getNumberOfPages();

  setFontNormal(doc, 8, [140, 140, 140]);

  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    doc.text(
      `${footerLabel} - Pagina ${page} de ${totalPages}`,
      PAGE_WIDTH / 2,
      287,
      {
        align: "center",
      },
    );
  }
}

function saveMonthlyReportPdf(payload: {
  report: MonthlyClassReportResponse;
  monthYear: string;
  generatedAt: Date;
}) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pdfDoc: JsPdfWithAutoTable = doc;

  const { report } = payload;

  const totalStudents = report.enrollments.length;
  const totalLessons = report.lessons.length;
  const totalHours = report.lessons.reduce(
    (sum, lesson) => sum + lesson.duration,
    0,
  );

  let currentY = MARGIN.top;

  doc.setFillColor(
    COLORS.primaryAzul[0],
    COLORS.primaryAzul[1],
    COLORS.primaryAzul[2],
  );
  doc.circle(MARGIN.left + 12, currentY + 12, 12, "F");
  setFontBold(doc, 10, COLORS.textLight);
  doc.text("Futuroon", MARGIN.left + 2, currentY + 14);

  setFontBold(doc, 20, COLORS.primaryAzul);
  doc.text(
    "Relatorio Mensal de Turma",
    PAGE_WIDTH - MARGIN.right,
    currentY + 10,
    {
      align: "right",
    },
  );

  setFontNormal(doc, 10, [120, 120, 120]);
  doc.text(
    "Projeto social Futuroon em São Gonçalo, RJ",
    PAGE_WIDTH - MARGIN.right,
    currentY + 13,
    {
      align: "right",
    },
  );
  doc.text(
    formatMonthYear(payload.monthYear),
    PAGE_WIDTH - MARGIN.right,
    currentY + 20,
    {
      align: "right",
    },
  );

  currentY += 28;

  doc.setDrawColor(
    COLORS.primaryAzul[0],
    COLORS.primaryAzul[1],
    COLORS.primaryAzul[2],
  );
  doc.setLineWidth(0.5);
  doc.line(MARGIN.left, currentY, PAGE_WIDTH - MARGIN.right, currentY);
  currentY += 7;

  doc.setFillColor(COLORS.bgLight[0], COLORS.bgLight[1], COLORS.bgLight[2]);
  doc.roundedRect(
    MARGIN.left,
    currentY,
    PAGE_WIDTH - (MARGIN.left + MARGIN.right),
    26,
    2,
    2,
    "F",
  );

  currentY += 7;

  setFontBold(doc, 10);
  doc.text("Turma:", MARGIN.left + 5, currentY);
  setFontNormal(doc, 10);
  doc.text(report.class.code, MARGIN.left + 20, currentY);

  setFontBold(doc, 10);
  doc.text("Status:", MARGIN.left + 78, currentY);
  setFontNormal(doc, 10);
  doc.text(
    getClassStatusLabel(report.class.status),
    MARGIN.left + 95,
    currentY,
  );

  currentY += 7;
  setFontBold(doc, 10);
  doc.text("Ementa:", MARGIN.left + 5, currentY);
  setFontNormal(doc, 10);
  doc.text(report.syllabus.title, MARGIN.left + 22, currentY);

  setFontBold(doc, 10);
  doc.text("Periodo:", MARGIN.left + 78, currentY);
  setFontNormal(doc, 10);
  doc.text(
    `${formatDate(report.class.startDate)} a ${formatDate(report.class.endDate)}`,
    MARGIN.left + 95,
    currentY,
  );

  currentY += 12;

  setFontBold(doc, 14, COLORS.primaryAzul);
  doc.text("Metricas da Turma", MARGIN.left, currentY);
  currentY += 3;

  autoTable(doc, {
    startY: currentY,
    head: [["Indicador", "Valor"]],
    body: [
      ["Status da turma", getClassStatusLabel(report.class.status)],
      ["Aulas no relatorio", String(totalLessons)],
      ["Carga horaria da ementa", `${report.syllabus.totalHours}h`],
      ["Carga horaria listada", `${totalHours}h`],
      ["Alunos matriculados", String(totalStudents)],
      [
        "Horario da turma",
        `${report.class.startTime} - ${report.class.endTime}`,
      ],
    ],
    theme: "striped",
    margin: { left: MARGIN.left, right: MARGIN.right },
    headStyles: { fillColor: COLORS.primaryAzul, textColor: COLORS.textLight },
    styles: { fontSize: 10, cellPadding: 2 },
  });

  currentY = (pdfDoc.lastAutoTable?.finalY ?? currentY) + 10;

  setFontBold(doc, 14, COLORS.primaryAzul);
  doc.text("Aulas do Periodo", MARGIN.left, currentY);
  currentY += 3;

  if (report.lessons.length === 0) {
    setFontNormal(doc, 10, [120, 120, 120]);
    doc.text(
      "Nenhuma aula encontrada no periodo selecionado.",
      MARGIN.left,
      currentY + 6,
    );
    currentY += 16;
  } else {
    autoTable(doc, {
      startY: currentY,
      head: [["No", "Aula", "Tipo", "Duracao", "Descricao"]],
      body: report.lessons.map((lesson) => [
        String(lesson.order),
        lesson.title,
        lesson.type,
        `${lesson.duration}h`,
        lesson.description.length > 60
          ? `${lesson.description.slice(0, 57)}...`
          : lesson.description,
      ]),
      theme: "grid",
      margin: { left: MARGIN.left, right: MARGIN.right },
      headStyles: {
        fillColor: COLORS.secondaryLaranja,
        textColor: COLORS.textLight,
      },
      bodyStyles: { fontSize: 9 },
      columnStyles: {
        0: { cellWidth: 12, halign: "center" },
        1: { cellWidth: 42 },
        2: { cellWidth: 28, halign: "center" },
        3: { cellWidth: 24, halign: "center" },
        4: { cellWidth: 74 },
      },
    });

    currentY = (pdfDoc.lastAutoTable?.finalY ?? currentY) + 10;
  }

  if (currentY > 220) {
    doc.addPage();
    currentY = MARGIN.top;
  }

  setFontBold(doc, 14, COLORS.primaryAzul);
  doc.text("Lista de Alunos", MARGIN.left, currentY);
  currentY += 3;

  if (report.enrollments.length === 0) {
    setFontNormal(doc, 10, [120, 120, 120]);
    doc.text(
      "Nenhum aluno matriculado nesta turma.",
      MARGIN.left,
      currentY + 6,
    );
  } else {
    autoTable(doc, {
      startY: currentY,
      head: [["Aluno", "Status"]],
      body: report.enrollments.map((student) => [
        student.studentName,
        getEnrollmentStatusLabel(student.status),
      ]),
      theme: "grid",
      margin: { left: MARGIN.left, right: MARGIN.right },
      headStyles: {
        fillColor: COLORS.primaryAzul,
        textColor: COLORS.textLight,
      },
      bodyStyles: { fontSize: 9 },
      columnStyles: {
        0: { cellWidth: 128 },
        1: { cellWidth: 57, halign: "center" },
      },
    });
  }

  addPdfFooter(
    doc,
    `Futuroon - São Gonçalo, RJ - Relatório mensal - Gerado em ${formatDateTime(payload.generatedAt)}`,
  );

  const filenameDate =
    payload.monthYear || new Date().toISOString().slice(0, 7);
  doc.save(`relatorio-mensal-${report.class.code}-${filenameDate}.pdf`);
}

function saveDeclarationPdf(payload: {
  title: string;
  report: StudentCertificateReportResponse;
  certificateType: StudentCertificateType;
  generatedAt: Date;
}) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

  let currentY = 24;

  doc.setDrawColor(
    COLORS.primaryAzul[0],
    COLORS.primaryAzul[1],
    COLORS.primaryAzul[2],
  );
  doc.setLineWidth(2);
  doc.rect(10, 10, 190, 277);
  doc.setLineWidth(0.5);
  doc.rect(12, 12, 186, 273);

  setFontBold(doc, 24, COLORS.primaryAzul);
  doc.text(payload.title, PAGE_WIDTH / 2, currentY + 24, { align: "center" });
  currentY += 50;

  setFontNormal(doc, 10, [120, 120, 120]);
  doc.text(
    "Projeto social Futuroon em São Gonçalo, RJ",
    PAGE_WIDTH / 2,
    currentY - 18,
    { align: "center" },
  );

  setFontNormal(doc, 12, COLORS.textMain);

  const { report } = payload;
  const enrollmentDate = formatDate(report.enrollment.enrolledAt);
  const classCode = report.enrollment.class.code;
  const courseName = report.enrollment.course.name;

  const lines =
    payload.certificateType === "CONCLUSION"
      ? [
          `Certificamos que ${report.student.name} concluiu com aproveitamento`,
          `as atividades da turma ${classCode}, do modulo ${courseName}.`,
          `Status academico atual: ${getStudentStatusLabel(report.student.status as StudentStatus)}.`,
        ]
      : [
          `Certificamos que ${report.student.name} encontra-se regularmente`,
          `matriculado(a) na turma ${classCode}, do modulo ${courseName}.`,
          `Data da matricula: ${enrollmentDate}.`,
        ];

  for (const line of lines) {
    doc.text(line, PAGE_WIDTH / 2, currentY, { align: "center" });
    currentY += 8;
  }

  currentY += 18;

  doc.text(
    `São Gonçalo, RJ, ${formatDate(payload.generatedAt)}`,
    PAGE_WIDTH / 2,
    currentY,
    {
      align: "center",
    },
  );

  currentY += 35;
  doc.line(60, currentY, 150, currentY);
  setFontNormal(doc, 10, COLORS.textMain);
  doc.text("Coordenacao Academica", PAGE_WIDTH / 2, currentY + 6, {
    align: "center",
  });

  addPdfFooter(
    doc,
    `Futuroon - São Gonçalo, RJ - Documento oficial - ${formatDateTime(payload.generatedAt)}`,
  );

  const filename = report.student.name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "");

  doc.save(
    `${payload.title.toLowerCase().replace(/\s+/g, "-")}-${filename}.pdf`,
  );
}

function SearchableSelect({
  id,
  value,
  onChange,
  options,
  placeholder,
  searchPlaceholder,
  emptyText,
  disabled,
}: {
  id: string;
  value: string;
  onChange: (value: string) => void;
  options: SearchableOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyText: string;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selectedOption = options.find((option) => option.value === value);

  const filteredOptions = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return options;
    }

    return options.filter((option) =>
      option.label.toLowerCase().includes(normalizedQuery),
    );
  }, [options, query]);

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        setOpen(nextOpen);

        if (!nextOpen) {
          setQuery("");
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between font-normal"
          disabled={disabled}
        >
          <span className="truncate">
            {selectedOption?.label ?? placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-(--radix-popover-trigger-width) p-0"
        align="start"
      >
        <div className="border-b p-2">
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={searchPlaceholder}
          />
        </div>

        <div className="max-h-64 overflow-y-auto p-1">
          {filteredOptions.length === 0 ? (
            <p className="px-2 py-3 text-sm text-muted-foreground">
              {emptyText}
            </p>
          ) : (
            filteredOptions.map((option) => {
              const isSelected = option.value === value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    setQuery("");
                  }}
                  className="flex w-full items-center rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      isSelected ? "opacity-100" : "opacity-0",
                    )}
                  />
                  <span className="truncate">{option.label}</span>
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}

export function CoordinatorReportsPage({
  classes,
  students,
}: CoordinatorReportsPageProps) {
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedGraduatedStudentId, setSelectedGraduatedStudentId] =
    useState("");
  const [selectedEnrolledStudentId, setSelectedEnrolledStudentId] =
    useState("");
  const [monthYear, setMonthYear] = useState("");
  const [generating, setGenerating] = useState<GeneratingType | null>(null);

  const studentsLookup = useMemo(
    () => [...students].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    [students],
  );
  const classOptions = useMemo<SearchableOption[]>(
    () =>
      classes.map((schoolClass) => ({
        value: schoolClass.id,
        label: schoolClass.code,
      })),
    [classes],
  );
  const studentOptions = useMemo<SearchableOption[]>(
    () =>
      studentsLookup.map((student) => ({
        value: student.id,
        label: student.name,
      })),
    [studentsLookup],
  );

  const isGenerating = generating !== null;

  const generateMonthlyReport = async () => {
    if (!selectedClassId || !monthYear) {
      toast.error("Selecione a turma e o mes de referencia.");
      return;
    }

    setGenerating("monthly");

    try {
      const schoolClass = classes.find((item) => item.id === selectedClassId);
      if (!schoolClass) {
        toast.error("Turma nao encontrada.");
        return;
      }

      const { month, year } = getMonthParts(monthYear);

      const monthNumber = Number(month);
      const yearNumber = Number(year);

      if (
        Number.isNaN(monthNumber) ||
        Number.isNaN(yearNumber) ||
        monthNumber < 1 ||
        monthNumber > 12
      ) {
        toast.error("Mes e ano invalidos.");
        return;
      }

      const monthlyReportResult = await getMonthlyClassReport(selectedClassId, {
        year: yearNumber,
        month: monthNumber,
      });

      if (!monthlyReportResult.success) {
        toast.error(monthlyReportResult.message);
        return;
      }

      saveMonthlyReportPdf({
        report: monthlyReportResult.data,
        monthYear,
        generatedAt: new Date(),
      });

      toast.success("Relatorio mensal gerado com sucesso.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setGenerating(null);
    }
  };

  const generateConclusionDeclaration = async () => {
    if (!selectedGraduatedStudentId) {
      toast.error("Selecione um aluno formado.");
      return;
    }

    setGenerating("conclusion");

    try {
      const student = studentsLookup.find(
        (item) => item.id === selectedGraduatedStudentId,
      );

      if (!student) {
        toast.error("Aluno nao encontrado.");
        return;
      }

      const certificateResult = await getStudentCertificateReport(
        student.id,
        "CONCLUSION",
      );

      if (!certificateResult.success) {
        toast.error(certificateResult.message);
        return;
      }

      saveDeclarationPdf({
        title: "Declaração de Conclusão",
        report: certificateResult.data,
        certificateType: "CONCLUSION",
        generatedAt: new Date(),
      });

      toast.success("Declaração de conclusão gerada com sucesso.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setGenerating(null);
    }
  };

  const generateEnrollmentDeclaration = async () => {
    if (!selectedEnrolledStudentId) {
      toast.error("Selecione um aluno matriculado.");
      return;
    }

    setGenerating("enrollment");

    try {
      const student = studentsLookup.find(
        (item) => item.id === selectedEnrolledStudentId,
      );

      if (!student) {
        toast.error("Aluno nao encontrado.");
        return;
      }

      const certificateResult = await getStudentCertificateReport(
        student.id,
        "ENROLLMENT",
      );

      if (!certificateResult.success) {
        toast.error(certificateResult.message);
        return;
      }

      saveDeclarationPdf({
        title: "Declaração de Matrícula",
        report: certificateResult.data,
        certificateType: "ENROLLMENT",
        generatedAt: new Date(),
      });

      toast.success("Declaração de matrícula gerada com sucesso.");
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setGenerating(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">Relatórios</h1>
        <p className="text-muted-foreground mt-1">
          Gere relatórios mensais e declarações em PDF
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <FileText className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle>Relatório Mensal de Turma</CardTitle>
                <CardDescription>
                  Relatório completo com diários de aula e lista de alunos
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="class-report">Turma</Label>
              <SearchableSelect
                id="class-report"
                value={selectedClassId}
                onChange={setSelectedClassId}
                options={classOptions}
                placeholder="Selecione uma turma"
                searchPlaceholder="Buscar turma..."
                emptyText="Nenhuma turma encontrada"
                disabled={isGenerating}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="month-year">Mes/Ano</Label>
              <Input
                id="month-year"
                type="month"
                value={monthYear}
                onChange={(event) => setMonthYear(event.target.value)}
              />
            </div>

            <Separator />

            <Button
              onClick={generateMonthlyReport}
              disabled={!selectedClassId || !monthYear || isGenerating}
              className="w-full"
            >
              {generating === "monthly" ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Gerando...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4 mr-2" />
                  Gerar Relatório
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-lg bg-green-600/10 flex items-center justify-center">
                  <Award className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <CardTitle>Declaração de Conclusão</CardTitle>
                  <CardDescription>
                    Certificado de conclusão de módulo
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student-conclusion">Aluno</Label>
                <SearchableSelect
                  id="student-conclusion"
                  value={selectedGraduatedStudentId}
                  onChange={setSelectedGraduatedStudentId}
                  options={studentOptions}
                  placeholder="Selecione um aluno"
                  searchPlaceholder="Buscar aluno..."
                  emptyText="Nenhum aluno encontrado"
                  disabled={isGenerating}
                />
              </div>

              <Button
                onClick={generateConclusionDeclaration}
                disabled={!selectedGraduatedStudentId || isGenerating}
                className="w-full"
              >
                {generating === "conclusion" ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Gerar Declaração
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center">
                  <FileCheck className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <CardTitle>Declaração de Matrícula</CardTitle>
                  <CardDescription>
                    Comprovante de matrícula ativa
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="student-enrollment">Aluno</Label>
                <SearchableSelect
                  id="student-enrollment"
                  value={selectedEnrolledStudentId}
                  onChange={setSelectedEnrolledStudentId}
                  options={studentOptions}
                  placeholder="Selecione um aluno"
                  searchPlaceholder="Buscar aluno..."
                  emptyText="Nenhum aluno encontrado"
                  disabled={isGenerating}
                />
              </div>

              <Button
                onClick={generateEnrollmentDeclaration}
                disabled={!selectedEnrolledStudentId || isGenerating}
                className="w-full"
              >
                {generating === "enrollment" ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Gerar Declaração
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="bg-primary/5 border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Calendar className="h-4 w-4" />
            Informações sobre os documentos
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <strong>Relatório Mensal:</strong> Documento de acompanhamento da
            turma no período selecionado. Reúne os dados mensais com base nos
            filtros de mês e ano para apoiar análise e prestação de contas.
          </p>
          <p>
            <strong>Declaração de Conclusão:</strong> Documento que comprova que
            o aluno concluiu a formação. É liberado apenas para alunos em status
            elegível retornado pelo endpoint.
          </p>
          <p>
            <strong>Declaração de Matrícula:</strong> Documento que comprova
            vínculo ativo do aluno com a turma/módulo. Também é disponibilizado
            somente para alunos em status elegível no endpoint.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
