export const resolveBin = (command: string): string => {
  if (process.platform !== 'win32') return command;
  if (command === 'pnpm') return 'pnpm.cmd';
  return command;
};
