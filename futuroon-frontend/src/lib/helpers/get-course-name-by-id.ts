export const getCourseNameById = (
  courseId: number | undefined,
  courses: Course[],
) => {
  if (!courseId) return "";

  const course = courses.find((c) => c.id === courseId);
  return course ? course.name : "";
};
