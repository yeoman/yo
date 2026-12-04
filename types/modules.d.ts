// The modules of yo's dependencies that ship no types.

declare module 'cli-list' {
  /**
  Split the arguments in lists, at each argument ending with a comma.
  */
  export default function list(arguments_: string[]): string[][];
}

declare module 'root-check' {
  /**
  Downgrade the root user, or exit with the message when it can't.
  */
  export default function rootCheck(message?: string): void;
}

declare module 'yeoman-doctor' {
  export default function doctor(): void;
}

declare module 'yeoman-character' {
  const yeomanCharacter: string;
  export default yeomanCharacter;
}
