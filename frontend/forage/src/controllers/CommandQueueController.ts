/**************************************************************
 *
 * Command Queue Controller
 * - Manages queuing, executing and dequeing commands
 * - Used by the HighlightAudioController
 *
 ***************************************************************/

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CommandMap = Record<string, (...args: any[]) => any>;

interface CommandQueueControllerOpts<CMap extends CommandMap> {
  commands: CMap;
  commandsNegateDuplicates?: (keyof CMap)[];
  commandsNegateSequence?: [keyof CMap, keyof CMap][];
}

/**
 *
 */
export class CommandQueueController<CMap extends CommandMap> {
  private readonly commands: CMap;
  private readonly commandsNegateDuplicates: (keyof CMap)[] = [];
  private readonly commandsNegateSequence: [keyof CMap, keyof CMap][] = [];
  private commandQueue: [commandName: keyof CMap, args: Parameters<CMap[keyof CMap]>][] = [];

  constructor(opts: CommandQueueControllerOpts<CMap>) {
    const { commands, commandsNegateDuplicates, commandsNegateSequence } = opts;
    this.commands = commands;
    this.commandsNegateDuplicates = commandsNegateDuplicates || [];
    this.commandsNegateSequence = commandsNegateSequence || [];
  }

  /**
   *
   */
  queue<K extends keyof CMap>(commandName: K, ...args: Parameters<CMap[K]>) {
    // // If matches negated sequence, remove.
    // // Only negates immediate sequences
    // const mostRecentCommand =
    //   this.commandQueue.length && this.commandQueue[this.commandQueue.length - 1];
    // const mostRecentCommandName = mostRecentCommand && mostRecentCommand[0];
    // if (mostRecentCommandName) {
    //   if (this.commandsNegateSequence.length) {
    //     const matchesDisallowedSequence = this.commandsNegateSequence.find(
    //       ([sequenceA, sequenceB]) =>
    //         sequenceA === mostRecentCommandName && sequenceB === commandName
    //     );
    //     if (matchesDisallowedSequence) {
    //       console.log('remove disallowed sequence: ', commandName);
    //       this.commandQueue.pop();
    //       return;
    //     }
    //   }
    // }
    // If duplicate, remove past item and add fresh item
    // Ignore arguments in deduplication
    if (this.commandsNegateDuplicates.includes(commandName)) {
      const someDuplicateCommandIndex = this.commandQueue.findIndex(
        (command) => command[0] === commandName,
      );
      if (someDuplicateCommandIndex !== -1) {
        // console.log('negate duplicate: ', commandName);
        this.commandQueue.splice(someDuplicateCommandIndex, 1);
      }
    }

    // console.log('push: ', commandName);
    this.commandQueue.push([commandName, args || []]);
  }

  /**
   *
   */
  async execute() {
    const commands = [...this.commandQueue];
    this.clear();
    for (const [name, args] of commands) {
      await this.commands[name](...args);
    }
  }

  /**
   *
   */
  clear() {
    this.commandQueue = [];
  }
}
