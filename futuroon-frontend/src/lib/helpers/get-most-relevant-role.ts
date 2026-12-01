export const getMostRelevantRole = (roles: UserRole[]) => {
  if (!roles || roles.length === 0) return null;
  const hierarchy = [
    "ADMIN",
    "DEVELOPER",
    "HUMAN_RESOURCES",
    "COORDINATOR",
    "INSTRUTOR",
  ] as UserRole[];

  return hierarchy.find((role) => roles.includes(role)) || null;
};
