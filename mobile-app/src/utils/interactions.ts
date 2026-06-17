/** Compare user ids from auth, likedBy arrays, etc. */
export function sameUserId(a?: string | null, b?: string | null): boolean {
  if (!a || !b) return false;
  return String(a) === String(b);
}

export function isUserInList(
  list: string[] | undefined,
  userId?: string | null
): boolean {
  if (!userId || !list?.length) return false;
  return list.some((id) => sameUserId(id, userId));
}

export function toggleUserInList(
  list: string[] | undefined,
  userId: string,
  active: boolean
): string[] {
  const current = list ?? [];
  if (active) {
    return isUserInList(current, userId)
      ? current
      : [...current, userId];
  }
  return current.filter((id) => !sameUserId(id, userId));
}
