import { Injectable, LoggerService as NestLogger } from '@nestjs/common';
import pino, { Logger, LoggerOptions } from 'pino';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class LoggerService implements NestLogger {
  private readonly logger: Logger;

  constructor(private readonly config: ConfigService) {
    const logCfg = this.config.get('log', { infer: true });
    const appCfg = this.config.get('app', { infer: true });

    const options: LoggerOptions = {
      level: logCfg.level,
      base: null,
      formatters: {
        level(label) {
          return { level: label.toUpperCase() };
        },
      },
      transport:
        appCfg.nodeEnv === 'development'
          ? {
              target: 'pino-pretty',
              options: {
                colorize: true,
                translateTime: 'SYS:standard',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    };

    this.logger = pino(options);
  }

  log(message: string, context?: string) {
    this.logger.info({ msg: message, context });
  }

  error(message: string, trace?: string, context?: string) {
    this.logger.error({ msg: message, trace, context });
  }

  warn(message: string, context?: string) {
    this.logger.warn({ msg: message, context });
  }

  debug(message: string, context?: string) {
    this.logger.debug({ msg: message, context });
  }

  verbose(message: string, context?: string) {
    this.logger.trace?.({ msg: message, context });
  }

  getPino() {
    return this.logger;
  }
}
