"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { FileDown, X } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import FormCheckbox from "@/components/ui/form-checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { generateInvestorReport } from "@/data-access/admin";
import {
  type ExportConfigFormData,
  type ExportConfigFormInput,
  exportConfigSchema,
} from "@/lib/validations/admin";

interface ExportConfigModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  courses: Course[];
}

function formatDateStart(value: string): string | undefined {
  if (!value) {
    return undefined;
  }

  return `${value}T00:00:00.000Z`;
}

function formatDateEnd(value: string): string | undefined {
  if (!value) {
    return undefined;
  }

  return `${value}T23:59:59.999Z`;
}

function formatGeneratedAt(date: Date): string {
  if (Number.isNaN(date.getTime())) {
    return "Data indisponível";
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
  }).format(date);
}

const COLORS = {
  primaryAzul: [0, 51, 102],
  secondaryLaranja: [255, 102, 0],
  textMain: [51, 51, 51],
  textLight: [255, 255, 255],
  bgLight: [245, 247, 250],
} satisfies Record<string, [number, number, number]>;

const MARGIN = { top: 20, right: 15, bottom: 20, left: 15 };
const PAGE_WIDTH = 210;
type JsPdfWithAutoTable = jsPDF & { lastAutoTable?: { finalY: number } };

function downloadInvestorReportPdf(
  report: AdminInvestorReportResponse,
  payload: AdminInvestorReportRequest,
  selectedCourseName?: string,
) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });
  const pdfDoc: JsPdfWithAutoTable = doc;

  let currentY = MARGIN.top;

  const setFontBold = (size = 11, color = COLORS.primaryAzul) => {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
  };

  const setFontNormal = (size = 10, color = COLORS.textMain) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
  };

  const addSectionTitle = (text: string) => {
    doc.setDrawColor(
      COLORS.secondaryLaranja[0],
      COLORS.secondaryLaranja[1],
      COLORS.secondaryLaranja[2],
    );
    doc.setLineWidth(1);
    doc.line(MARGIN.left, currentY - 1, MARGIN.left + 10, currentY - 1); // Linha curta

    setFontBold(14, COLORS.primaryAzul);
    doc.text(text.toUpperCase(), MARGIN.left, currentY);
    currentY += 8;
  };

  const logoSize = 25;

  doc.setFillColor(
    COLORS.primaryAzul[0],
    COLORS.primaryAzul[1],
    COLORS.primaryAzul[2],
  );
  doc.circle(
    MARGIN.left + logoSize / 2,
    currentY + logoSize / 2,
    logoSize / 2,
    "F",
  );
  setFontBold(10, COLORS.textLight);
  doc.text("LOGO", MARGIN.left + 7, currentY + logoSize / 2 + 2);
  setFontNormal();

  setFontBold(20, COLORS.primaryAzul);
  const title = "Relatório para Investidor";
  doc.text(title, PAGE_WIDTH - MARGIN.right, currentY + 10, { align: "right" });

  currentY += logoSize + 5;
  doc.setDrawColor(
    COLORS.primaryAzul[0],
    COLORS.primaryAzul[1],
    COLORS.primaryAzul[2],
  );
  doc.setLineWidth(0.5);
  doc.line(MARGIN.left, currentY, PAGE_WIDTH - MARGIN.right, currentY);
  currentY += 8;

  doc.setFillColor(COLORS.bgLight[0], COLORS.bgLight[1], COLORS.bgLight[2]);
  doc.roundedRect(
    MARGIN.left,
    currentY,
    PAGE_WIDTH - (MARGIN.left + MARGIN.right),
    22,
    2,
    2,
    "F",
  );
  currentY += 7;

  const period =
    payload.startDate && payload.endDate
      ? `${payload.startDate.slice(0, 10)} a ${payload.endDate.slice(0, 10)}`
      : "Todos os períodos";

  setFontBold(10);
  doc.text("Módulo:", MARGIN.left + 5, currentY);
  setFontNormal(10);
  doc.text(selectedCourseName || "Todos", MARGIN.left + 22, currentY);

  setFontBold(10);
  doc.text("Período:", MARGIN.left + 100, currentY);
  setFontNormal(10);
  doc.text(period, MARGIN.left + 118, currentY);

  currentY += 7;
  setFontBold(10);
  doc.text("Gerado em:", MARGIN.left + 5, currentY);
  setFontNormal(10);
  doc.text(formatGeneratedAt(new Date()), MARGIN.left + 28, currentY);

  currentY += 15;

  if (report.projectMetrics) {
    addSectionTitle("Métricas Principais do Projeto");

    const metrics = report.projectMetrics;
    const cardWidth = (PAGE_WIDTH - MARGIN.left - MARGIN.right - 10) / 4;
    const cardHeight = 25;
    let cardX = MARGIN.left;

    const drawMetricCard = (title: string, value: string, unit = "") => {
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(230, 230, 230);
      doc.roundedRect(cardX, currentY, cardWidth, cardHeight, 1, 1, "FD");

      setFontNormal(9, [100, 100, 100]);
      doc.text(title, cardX + cardWidth / 2, currentY + 7, { align: "center" });

      setFontBold(16, COLORS.secondaryLaranja);
      doc.text(`${value}${unit}`, cardX + cardWidth / 2, currentY + 16, {
        align: "center",
      });

      cardX += cardWidth + 3.3;
    };

    drawMetricCard("Total de Alunos", metrics.totalStudents.toString());
    drawMetricCard("Taxa Conclusão", metrics.completionRate.toString(), "%");
    drawMetricCard("Taxa Evasão", metrics.dropoutRate.toString(), "%");
    drawMetricCard("Horas Ministradas", metrics.totalHoursTaught.toString());

    currentY += cardHeight + 12;
  }

  if (report.studentMetrics) {
    addSectionTitle("Distribuição de Turmas");

    autoTable(doc, {
      startY: currentY,
      head: [["Status da Turma", "Quantidade"]],
      body: [
        ["Planejadas", report.studentMetrics.classDistribution.planned],
        ["Em andamento", report.studentMetrics.classDistribution.inProgress],
        ["Finalizadas", report.studentMetrics.classDistribution.finished],
      ],
      margin: { left: MARGIN.left },
      tableWidth: PAGE_WIDTH / 2 - MARGIN.left, // Ocupa meia página
      theme: "striped",
      headStyles: {
        fillColor: COLORS.primaryAzul,
        textColor: COLORS.textLight,
      },
      styles: { fontSize: 10, cellPadding: 2 },
    });

    const finalYPrevTable = pdfDoc.lastAutoTable?.finalY ?? currentY;

    doc.text(
      "Evolução Mensal (Retenção vs Evasão)",
      PAGE_WIDTH / 2 + 5,
      finalYPrevTable - 3 * 4 - 8,
    );

    const retentionData = report.studentMetrics.retentionVsDropout;

    if (retentionData.length === 0) {
      setFontNormal(10, [150, 150, 150]);
      doc.text(
        "Sem dados para o período.",
        PAGE_WIDTH / 2 + 10,
        finalYPrevTable - 10,
      );
      currentY = finalYPrevTable + 10;
    } else {
      const tableBody = retentionData.map((item) => [
        item.month,
        item.activeEnrollments,
        item.completedStudents,
        item.dropoutStudents,
      ]);

      autoTable(doc, {
        startY: finalYPrevTable - 3 * 4 - 5,
        head: [["Mês", "Ativos", "Concluídos", "Evadidos"]],
        body: tableBody,
        margin: { left: PAGE_WIDTH / 2 + 5 },
        tableWidth: PAGE_WIDTH / 2 - MARGIN.right - 5,
        theme: "grid",
        headStyles: {
          fillColor: COLORS.secondaryLaranja,
          textColor: COLORS.textLight,
        },
        styles: { fontSize: 9, cellPadding: 2, halign: "center" },
        columnStyles: { 0: { halign: "left" } },
      });

      currentY = (pdfDoc.lastAutoTable?.finalY ?? finalYPrevTable) + 12;
    }
  }

  if (report.instructorPerformance) {
    addSectionTitle("Equipe de Ensino");

    autoTable(doc, {
      startY: currentY,
      body: [
        [
          {
            content: "Coordenadores",
            styles: { fontStyle: "bold", textColor: COLORS.primaryAzul },
          },
          report.instructorPerformance.team.coordinators,
        ],
        [
          {
            content: "Instrutores",
            styles: { fontStyle: "bold", textColor: COLORS.primaryAzul },
          },
          report.instructorPerformance.team.instructors,
        ],
      ],
      margin: { left: MARGIN.left },
      tableWidth: PAGE_WIDTH / 3,
      theme: "plain",
      styles: { fontSize: 10, cellPadding: 3 },
    });

    currentY = (pdfDoc.lastAutoTable?.finalY ?? currentY) + 15;
  }

  const totalPages = doc.getNumberOfPages();

  setFontNormal(8, [150, 150, 150]);

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    const footerText = `ONG Nome da Organização - Relatório de Investidor - Página ${i} de ${totalPages}`;
    doc.text(footerText, PAGE_WIDTH / 2, 287, { align: "center" }); // Quase no fim da página A4
  }

  const fileDate = new Date().toISOString().slice(0, 10);
  doc.save(`relatorio-investidor-${fileDate}.pdf`);
}

export function ExportConfigModal({
  open,
  onOpenChange,
  courses,
}: ExportConfigModalProps) {
  const [courseId, setCourseId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ExportConfigFormInput, undefined, ExportConfigFormData>({
    resolver: zodResolver(exportConfigSchema),
    defaultValues: {
      includeProjectMetrics: true,
      includeStudentMetrics: true,
      includeInstructorPerformance: true,
    },
  });

  const includeProjectMetrics = Boolean(watch("includeProjectMetrics"));
  const includeStudentMetrics = Boolean(watch("includeStudentMetrics"));
  const includeInstructorPerformance = Boolean(
    watch("includeInstructorPerformance"),
  );

  const hasActiveFilters = Boolean(courseId || startDate || endDate);

  const handleClearFilters = () => {
    setCourseId("");
    setStartDate("");
    setEndDate("");
  };

  const onSubmit = async (data: ExportConfigFormData) => {
    if (
      !data.includeProjectMetrics &&
      !data.includeStudentMetrics &&
      !data.includeInstructorPerformance
    ) {
      toast.error("Selecione ao menos uma secao do relatorio.");
      return;
    }

    const payload: AdminInvestorReportRequest = {
      courseId: courseId || undefined,
      startDate: formatDateStart(startDate),
      endDate: formatDateEnd(endDate),
      includeProjectMetrics: data.includeProjectMetrics,
      includeStudentMetrics: data.includeStudentMetrics,
      includeInstructorPerformance: data.includeInstructorPerformance,
    };

    const result = await generateInvestorReport(payload);

    if (!result.success) {
      toast.error(result.message);
      return;
    }

    const selectedCourseName = courses.find(
      (course) => String(course.id) === courseId,
    )?.name;

    downloadInvestorReportPdf(result.data, payload, selectedCourseName);
    toast.success("Relatorio gerado com sucesso.");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-h-[90vh] max-w-2xl overflow-y-auto"
        onClose={() => onOpenChange(false)}
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileDown className="h-5 w-5 text-blue-600" />
            Configurar exportacao de relatorio para investidor
          </DialogTitle>
          <DialogDescription>
            Selecione filtros e secoes para gerar o PDF.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <div className="space-y-4 rounded-lg bg-gray-50 p-4">
            <h3 className="text-sm font-semibold text-gray-900">Filtros</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="course-export">Módulo</Label>
                <Select
                  value={courseId || "all"}
                  onValueChange={(value) =>
                    setCourseId(value === "all" ? "" : value)
                  }
                >
                  <SelectTrigger id="course-export">
                    <SelectValue placeholder="Todos os módulos" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos</SelectItem>
                    {courses.map((course) => (
                      <SelectItem key={course.id} value={String(course.id)}>
                        {course.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="start-date-export">Data inicial</Label>
                <Input
                  id="start-date-export"
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-date-export">Data final</Label>
                <Input
                  id="end-date-export"
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  min={startDate}
                />
              </div>
            </div>

            {hasActiveFilters && (
              <Button
                type="button"
                onClick={handleClearFilters}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <X className="h-4 w-4" />
                Limpar filtros
              </Button>
            )}
          </div>

          <div className="space-y-3 rounded-lg border p-4">
            <h3 className="text-sm font-semibold">Seções de relatórios</h3>

            <FormCheckbox
              id="include-project-metrics"
              label="Metricas do projeto"
              checked={includeProjectMetrics}
              onChange={(checked) =>
                setValue("includeProjectMetrics", checked, {
                  shouldDirty: true,
                })
              }
            />

            <FormCheckbox
              id="include-student-metrics"
              label="Metricas de alunos"
              checked={includeStudentMetrics}
              onChange={(checked) =>
                setValue("includeStudentMetrics", checked, {
                  shouldDirty: true,
                })
              }
            />

            <FormCheckbox
              id="include-instructor-performance"
              label="Desempenho de instrutores"
              checked={includeInstructorPerformance}
              onChange={(checked) =>
                setValue("includeInstructorPerformance", checked, {
                  shouldDirty: true,
                })
              }
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" className="gap-2" disabled={isSubmitting}>
              <FileDown className="h-4 w-4" />
              {isSubmitting ? "Gerando..." : "Gerar relatorio"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
