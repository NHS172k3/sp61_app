export const TASK_URL_BASE = 'https://sp0061.web.app/task/';

export function encodeTaskQR(taskId: string): string {
  return `${TASK_URL_BASE}${taskId}`;
}
