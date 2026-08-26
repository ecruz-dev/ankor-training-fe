export type CommandSuccess = {
  readonly ok: true;
};

export type CommandFailure = {
  readonly ok: false;
  readonly message: string;
};

export type CommandResult = CommandSuccess | CommandFailure;
