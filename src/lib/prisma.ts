// Re-evaluating prisma client
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'

const prismaClientSingleton = () => {
  const fullUrl = process.env.DATABASE_URL || "postgres://postgres:postgres@127.0.0.1:51214/template1?sslmode=disable";

  const url = new URL(fullUrl);
  url.searchParams.delete('connection_limit');
  url.searchParams.delete('connect_timeout');
  url.searchParams.delete('pool_timeout');
  url.searchParams.delete('socket_timeout');
  url.searchParams.delete('max_idle_connection_lifetime');
  url.searchParams.delete('single_use_connections');

  const pool = new pg.Pool({
    connectionString: url.toString(),
    max: 5
  })

  pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err)
  })

  const adapter = new PrismaPg(pool)

  const client = new PrismaClient({
    adapter,
    log: ['error', 'warn']
  })

  return client
}

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prisma ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma
