enum LogLevel {
  INFO = "INFO",
  WARN = "WARN",
  ERROR = "ERROR",
  DEBUG = "DEBUG",
}

class Logger {
  private formatMessage(
    level: LogLevel,
    message: string,
    meta?: Record<string, any>
  ): string {
    const timestamp = new Date().toISOString();
    const metaString = meta ? ` ${JSON.stringify(meta)}` : "";
    return `[${timestamp}] [${level}] ${message}${metaString}`;
  }

  info(message: string, meta?: Record<string, any>): void {
    console.log(this.formatMessage(LogLevel.INFO, message, meta));
  }

  warn(message: string, meta?: Record<string, any>): void {
    console.warn(this.formatMessage(LogLevel.WARN, message, meta));
  }

  error(
    message: string,
    error?: Error | unknown,
    meta?: Record<string, any>
  ): void {
    const errorMeta =
      error instanceof Error
        ? {
            message: error.message,
            stack: error.stack,
            ...meta,
          }
        : { error, ...meta };

    console.error(this.formatMessage(LogLevel.ERROR, message, errorMeta));
  }

  debug(message: string, meta?: Record<string, any>): void {
    if (process.env.NODE_ENV !== "production") {
      console.debug(this.formatMessage(LogLevel.DEBUG, message, meta));
    }
  }
}

export const logger = new Logger();
