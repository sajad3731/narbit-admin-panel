export const fullNameCreator = (
  firstName: string | null | undefined,
  lastName: string | null | undefined
): string => {
  if (!firstName && !lastName) {
    return '-';
  } else if (firstName && !lastName) {
    return `${firstName}`;
  } else if (!firstName && lastName) {
    return `${lastName}`;
  } else {
    return `${firstName} ${lastName}`;
  }
};
