interface ConfigReader {
  get(key: string): string | undefined
}

export function createLoggerConfig(config: ConfigReader) {
  return {
    pinoHttp: {
      level: config.get('NODE_ENV') === 'production' ? 'info' : 'debug',
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          ignore: 'pid,hostname,req',
          translateTime: 'yyyy-mm-dd HH:MM:ss',
          singleLine: true,
          messageKey: 'message',
          levelFirst: true,
        },
      },
      messageKey: 'message',
      timestamp: () => `,"time":"${new Date().toISOString()}"`,
      customLogLevel: function (_req: any, res: any, err?: any) {
        if (err || res.statusCode >= 500) return 'error'
        if (res.statusCode >= 400) return 'warn'
        return 'info'
      },
      customSuccessMessage: function (req: any, res: any) {
        return `${req.method} ${req.url} ${res.statusCode}`
      },
      customErrorMessage: function (req: any, res: any) {
        return `${req.method} ${req.url} ${res.statusCode}`
      },
    },
  }
}
