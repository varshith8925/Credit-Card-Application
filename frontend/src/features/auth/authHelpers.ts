import type { Role } from '@/types/enums';

export function getHomeRouteForRole(role: Role): string {
  return role === 'ADMIN' ? '/admin' : '/dashboard';
}
