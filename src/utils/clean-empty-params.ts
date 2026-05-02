export const cleanEmptyParams = <T extends Record<string, any>>(params: T): Record<string, any> =>
  Object.entries(params).reduce(
    (acc, [key, value]) => {
      if (value === undefined || value === null || value === '') {
        return acc;
      }

      if (Array.isArray(value) && (value.length === 0 || value.every((v) => !v))) {
        return acc;
      }

      acc[key] = value;
      return acc;
    },
    {} as Record<string, any>
  );
