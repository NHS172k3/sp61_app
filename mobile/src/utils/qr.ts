export const TASK_URL_BASE = 'https://sp0061.web.app/task/';

export function encodeTaskQR(taskId: string): string {
  return `${TASK_URL_BASE}${taskId}`;
}

export function decodeTaskQR(data: string): string | null {
  if (data.startsWith(TASK_URL_BASE)) {
    return data.replace(TASK_URL_BASE, '');
  }
  // fallback for custom scheme
  if (data.startsWith('sp0061://task/')) {
    return data.replace('sp0061://task/', '');
  }
  return null;
}
