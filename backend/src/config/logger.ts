/* Simple console-based logger for now; can be swapped with pino/winston later. */
export const logger = {
  info: (msg: string, meta?: unknown) => {
    // eslint-disable-next-line no-console
    console.log(`[INFO] ${msg}`, meta || '');
  },
  error: (msg: string, meta?: unknown) => {
    // eslint-disable-next-line no-console
    console.error(`[ERROR] ${msg}`, meta || '');
  }
};
