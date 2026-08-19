import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { to } from '@repo/common'
import { RpcException } from '@nestjs/microservices'
import { status } from '@grpc/grpc-js'
import { CONNECTION_RETRIES } from '../common/constants'
import * as schema from './schema'

@Injectable()
export class DrizzleService implements OnModuleDestroy, OnModuleInit {
  private readonly logger = new Logger(DrizzleService.name)
  public db: NodePgDatabase<typeof schema>
  private pool: Pool

  constructor(config: ConfigService) {
    this.pool = new Pool({ connectionString: config.get<string>('DATABASE_URL') })
    this.db = drizzle(this.pool, { schema })
  }

  async onModuleInit() {
    const attempts = Array.from({ length: CONNECTION_RETRIES }, (_, i) => i + 1)

    for (const attempt of attempts) {
      if (attempt > 1) await new Promise((resolve) => setTimeout(resolve, attempt * 2000))

      const ok = await to(this.checkConnection()).then(
        () => true,
        (error) => {
          this.logger.error(
            `Database connection check failed. Retrying ${attempt} attempt in ${(attempt * 2000) / 1000} seconds...`,
            error,
          )
          return false
        },
      )
      if (ok) {
        this.logger.log('Database connection check successful.')
        return
      }
    }

    throw new RpcException({
      code: status.RESOURCE_EXHAUSTED,
      message: 'Database connection check failed',
    })
  }

  async checkConnection(): Promise<void> {
    const dbConn = await to(this.pool.connect(), {
      code: status.UNAVAILABLE,
      message: 'Database not reachable',
    })

    await to(dbConn.query('SELECT 1'), {
      code: status.INTERNAL,
      message: 'Database query failed',
    }).finally(() => dbConn.release())
  }

  async onModuleDestroy() {
    await to(this.pool.end(), {
      code: status.FAILED_PRECONDITION,
      message: 'Database pool could not be finished',
    })
  }
}
