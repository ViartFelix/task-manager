export function undefinedIfNull<T>(object: T | null): T | undefined {
  return object === null ? undefined : object
}

export function nullIfUndefined<T>(object: T | undefined): T | null {
  return object === undefined ? null : object
}
