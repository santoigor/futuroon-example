export const cacheTags = {
  classes: {
    list: "classes:list",
    recent: "classes:recent",
    lookup: "classes:lookup",
    byId: (id: string) => `classes:${id}`,
    students: (id: string) => `classes:${id}:students`,
  },
  students: {
    list: "students:list",
    lookup: "students:lookup",
    byId: (id: string) => `students:${id}`,
    academicProfile: (id: string) => `students:${id}:academic-profile`,
    notes: (id: string) => `students:notes:${id}`,
  },
  courses: {
    list: "courses:list",
    lookup: "courses:lookup",
    byId: (id: string) => `courses:${id}`,
  },
  coordinator: {
    dashboard: "coordinator:dashboard",
    demographics: "coordinator:demographics",
    list: "coordinators:list",
    byId: (id: string) => `coordinators:${id}`,
  },
  instructors: {
    list: "instructors:list",
    directory: "instructors:directory",
    byId: (id: string) => `instructors:${id}`,
    dashboard: "instructors:dashboard",
    classes: "instructors:classes",
    classById: (id: string) => `instructors:classes:${id}`,
    classJournals: (classId: string) =>
      `instructors:classes:${classId}:journals`,
    journalById: (journalId: string) => `instructors:journals:${journalId}`,
    assessmentGrades: (assessmentId: string) =>
      `instructors:assessments:${assessmentId}:grades`,
  },
  admin: {
    dashboard: "admin:dashboard",
    demographics: "admin:demographics",
  },
  lessons: {
    byId: (id: string) => `lessons:${id}`,
  },
  syllabuses: {
    list: "syllabuses:list",
    lookup: "syllabuses:lookup",
    byId: (id: string) => `syllabuses:${id}`,
  },
  users: {
    list: "users:list",
    pending: "users:pending",
    byId: (id: string) => `users:${id}`,
  },
  tags: {
    list: "tags:list",
  },
  permissions: {
    list: "permissions:list",
  },
  developer: {
    system: "developer:system",
    health: "developer:health",
    errors: "developer:errors",
    securityAlerts: "developer:security-alerts",
  },
  volunteers: {
    list: "volunteers:list",
    byId: (id: string) => `volunteers:${id}`,
  },
  profile: {
    me: "profile:me",
  },
  auth: {
    sessions: "auth:sessions",
  },
  lookup: {
    all: "lookup:all",
    ethnicRacial: "lookup:ethnic-racial",
    genderIdentities: "lookup:gender-identities",
    sexualOrientations: "lookup:sexual-orientations",
    educationalLevels: "lookup:educational-levels",
  },
} as const;

export function withCommonLookupTags(tags: string[]): string[] {
  return [cacheTags.lookup.all, ...tags];
}
