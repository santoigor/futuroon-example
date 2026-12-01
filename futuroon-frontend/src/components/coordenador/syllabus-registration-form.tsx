"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, Loader2, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FormField } from "@/components/ui/form-field";
import { FormSelect } from "@/components/ui/form-select";
import { editOrCreateSyllabuses } from "@/data-access/syllabus";
import {
  type SyllabusFormData,
  syllabusSchemaRefined,
} from "@/lib/validations/schemas";

type SyllabusRegistrationFormProps = {
  courses: CourseResponseDto[];
  courseTags: CourseTagResponseDto[];
  syllabus?: DetailedSyllabus;
};

export function SyllabusRegistrationForm({
  courses,
  courseTags,
  syllabus,
}: SyllabusRegistrationFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isUpdate = !!syllabus?.id;

  // Ao editar, o curso vem do módulo ao qual a ementa já pertence.
  const currentCourse = syllabus?.courseId
    ? courses.find((course) => course.id === syllabus.courseId)
    : undefined;
  const currentCourseTag = currentCourse?.tags?.[0];

  const defaultValues: SyllabusFormData = {
    title: syllabus?.title || "",
    description: syllabus?.description || "",
    totalHours: syllabus?.totalHours || 1,
    courseId: syllabus?.courseId ?? undefined,
    courseName: currentCourse?.name ?? "",
    courseTagId: currentCourseTag?.id,
    courseTagName: currentCourseTag?.name ?? "",
    objectives: syllabus?.objectives.map((objetivo) => {
      return { value: objetivo };
    }) || [
      {
        value: "",
      },
    ],
    lessons: (syllabus?.lessons ||
      defaultLesson) as SyllabusFormData["lessons"],
  };

  const {
    register,
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
    control,
  } = useForm<SyllabusFormData>({
    resolver: zodResolver(syllabusSchemaRefined),
    defaultValues: defaultValues,
  });

  const {
    fields: lessonsFields,
    append: addLesson,
    remove: removeLesson,
  } = useFieldArray<SyllabusFormData, "lessons">({
    control,
    name: "lessons",
  });

  const {
    fields: objectivesFields,
    append: addObjective,
    remove: removeObjective,
  } = useFieldArray<SyllabusFormData, "objectives">({
    control,
    name: "objectives",
  });

  const [isCourseInputFocused, setIsCourseInputFocused] = useState(false);
  const [isCourseTagInputFocused, setIsCourseTagInputFocused] = useState(false);

  const courseNameValue = watch("courseName") || "";
  const courseTagNameValue = watch("courseTagName") || "";

  const normalizedCourseQuery = courseNameValue.trim().toLowerCase();
  const filteredCourses = normalizedCourseQuery
    ? courses
        .filter((course) =>
          course.name.toLowerCase().includes(normalizedCourseQuery),
        )
        .slice(0, 6)
    : courses.slice(0, 6);

  const normalizedCourseTagQuery = courseTagNameValue.trim().toLowerCase();
  const filteredCourseTags = normalizedCourseTagQuery
    ? courseTags
        .filter((tag) =>
          tag.name.toLowerCase().includes(normalizedCourseTagQuery),
        )
        .slice(0, 6)
    : courseTags.slice(0, 6);

  const onSubmit = async (data: SyllabusFormData) => {
    setIsSubmitting(true);

    const createdSyllabus = await editOrCreateSyllabuses(syllabus?.id, data);

    setIsSubmitting(false);

    if (!createdSyllabus.success) {
      toast.error(createdSyllabus.message);
      return;
    }

    const successMessage = isUpdate
      ? "Ementa atualizada com sucesso!"
      : "Ementa cadastrada com sucesso!";

    toast.success(successMessage);

    router.push("/painel/coordenador/ementas");
  };

  const handleAddLesson = () => {
    addLesson({
      order: lessonsFields.length + 1,
      title: "",
      description: "",
      duration: 0,
      type: "TEORICA",
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          {/* Informações Básicas */}
          <Card>
            <CardHeader>
              <CardTitle>Informações Básicas</CardTitle>
              <CardDescription>Dados principais da ementa</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative">
                <FormField
                  label="Curso"
                  placeholder="Digite o nome do curso ou selecione"
                  error={
                    errors.courseTagId?.message || errors.courseTagName?.message
                  }
                  {...register("courseTagName")}
                  onFocus={() => setIsCourseTagInputFocused(true)}
                  onBlur={() => {
                    setTimeout(() => setIsCourseTagInputFocused(false), 150);
                  }}
                  onChange={(e) => {
                    const value = (e.target as HTMLInputElement).value;
                    setValue("courseTagName", value, { shouldValidate: true });
                    if (value.trim()) setValue("courseTagId", undefined);
                  }}
                />

                {isCourseTagInputFocused && filteredCourseTags.length > 0 && (
                  <div className="absolute z-20 mt-1 max-h-44 w-full overflow-y-auto rounded-md border bg-popover p-1 shadow-md">
                    {filteredCourseTags.map((tag) => (
                      <button
                        key={tag.id}
                        type="button"
                        className="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
                        onMouseDown={(event) => {
                          event.preventDefault();
                          setValue("courseTagId", tag.id, {
                            shouldValidate: true,
                          });
                          setValue("courseTagName", tag.name, {
                            shouldValidate: true,
                          });
                          setIsCourseTagInputFocused(false);
                        }}
                      >
                        <span>{tag.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="relative">
                <FormField
                  label="Módulo *"
                  placeholder="Digite o nome do módulo ou selecione"
                  error={errors.courseId?.message || errors.courseName?.message}
                  {...register("courseName")}
                  onFocus={() => setIsCourseInputFocused(true)}
                  onBlur={() => {
                    setTimeout(() => setIsCourseInputFocused(false), 150);
                  }}
                  onChange={(e) => {
                    const value = (e.target as HTMLInputElement).value;
                    setValue("courseName", value, { shouldValidate: true });
                    // Clear any previously selected courseId when typing
                    if (value.trim()) setValue("courseId", undefined);
                  }}
                />

                {isCourseInputFocused && filteredCourses.length > 0 && (
                  <div className="absolute z-20 mt-1 max-h-44 w-full overflow-y-auto rounded-md border bg-popover p-1 shadow-md">
                    {filteredCourses.map((course) => (
                      <button
                        key={course.id}
                        type="button"
                        className="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent"
                        onMouseDown={(event) => {
                          event.preventDefault();
                          setValue("courseId", course.id, {
                            shouldValidate: true,
                          });
                          setValue("courseName", course.name, {
                            shouldValidate: true,
                          });
                          setIsCourseInputFocused(false);
                        }}
                      >
                        <span>{course.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Título */}
              <FormField
                label="Nome da Ementa *"
                placeholder="Ex: Desenvolvimento Web Fullstack"
                error={errors.title?.message}
                {...register("title")}
              />

              {/* Carga Horária Total */}
              <FormField
                label="Carga Horária Total (horas) *"
                placeholder="Ex: 120"
                type="number"
                min="1"
                error={errors.totalHours?.message}
                {...register("totalHours", { valueAsNumber: true })}
              />

              {/* Descrição */}
              <FormField
                label="Descrição da Ementa *"
                placeholder="Ex: 120"
                type="text"
                error={errors.description?.message}
                {...register("description")}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Objetivos da Ementa</CardTitle>
                  <CardDescription>
                    Liste os principais resultados esperados para esta
                    disciplina.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outlinePrimary"
                  size="sm"
                  onClick={() =>
                    addObjective({
                      value: "",
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar objetivo
                </Button>
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-3">
                {objectivesFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-end gap-2 group relative"
                  >
                    <div className="flex-1">
                      <FormField
                        label={`Objetivo ${index + 1} *`}
                        placeholder="Ex: Introdução ao HTML"
                        error={errors.objectives?.[index]?.message}
                        {...register(`objectives.${index}.value` as const)}
                      />
                    </div>

                    {/* 2. O botão de remover agora está dentro do loop e alinhado ao campo */}
                    {objectivesFields.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon" // Use "icon" se o seu componente Button suportar, para ficar quadrado
                        className="mb-0.5" // Ajuste fino para alinhar com o input (ignorando a label)
                        onClick={() => removeObjective(index)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Aulas */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Aulas</CardTitle>
                  <CardDescription>
                    {lessonsFields.length} aula(s) cadastrada(s)
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outlinePrimary"
                  size="sm"
                  onClick={handleAddLesson}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Aula
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col-reverse gap-y-4">
              {lessonsFields.map((field, index) => (
                <Card key={field.id} className="border-2">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                        <CardTitle className="text-lg">
                          Aula {index + 1}
                        </CardTitle>
                      </div>

                      {lessonsFields.length >= 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeLesson(index)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <input
                      type="hidden"
                      {...register(`lessons.${index}.order`)}
                      value={index + 1}
                    />

                    <FormField
                      label="Nome da Aula *"
                      placeholder="Ex: Introdução ao HTML"
                      error={errors.lessons?.[index]?.title?.message}
                      {...register(`lessons.${index}.title`)}
                    />

                    <FormSelect
                      label="Tipo de Aula *"
                      placeholder="Selecione"
                      error={errors.lessons?.[index]?.type?.message}
                      onValueChange={(value) =>
                        setValue(`lessons.${index}.type`, value as LessonsType)
                      }
                      options={lessonTypeOptions}
                    />

                    <FormField
                      id={`lessons.${index}.duration`}
                      label="Carga Horária (horas) *"
                      error={errors.lessons?.[index]?.duration?.message}
                      type="number"
                      min="1"
                      placeholder="2"
                      {...register(`lessons.${index}.duration`, {
                        valueAsNumber: true,
                      })}
                    />

                    <FormField
                      id={`lessons.${index}.description`}
                      label="Descrição da aula *"
                      error={errors.lessons?.[index]?.description?.message}
                      type="text"
                      placeholder="Descrição da aula"
                      {...register(`lessons.${index}.description`)}
                    />
                  </CardContent>
                </Card>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Ações</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Salvando...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4 mr-2" />
                    Salvar Ementa
                  </>
                )}
              </Button>
              <Link href="/painel/coordenador/ementas">
                <Button type="button" variant="outline" className="w-full">
                  Cancelar
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Help */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Dicas</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground space-y-2">
              {isUpdate ? (
                <>
                  <p>• Todas as alterações substituem os dados anteriores</p>
                  <p>• Remover uma aula não pode ser desfeito</p>
                  <p>• Certifique-se de revisar antes de salvar</p>
                  <p>
                    • Você pode digitar o nome de um módulo novo ou existente
                  </p>
                  <p>• Você pode adicionar ou remover aulas</p>
                </>
              ) : (
                <>
                  <p>• Preencha o nome da ementa</p>
                  <p>• Digite o nome do módulo para vincular ou cadastrar</p>
                  <p>• O curso é opcional e agrupa vários módulos</p>
                  <p>• Adicione pelo menos uma aula</p>
                  <p>• Cada aula deve ter nome e carga horária</p>
                  <p>• A descrição é opcional mas recomendada</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}

export const lessonTypeOptions = [
  { id: "TEORICA", label: "Teórica" },
  { id: "PRATICA", label: "Prática" },
  { id: "AVALIACAO", label: "Avaliação" },
];

const defaultLesson = [
  {
    title: "",
    description: "",
    duration: 1,
    order: 1,
    type: "TEORICA" as const,
  },
];
