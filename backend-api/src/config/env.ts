const parsePort = (value: string | undefined, fallback: number): number => {
  const port = Number(value)
  return Number.isInteger(port) && port > 0 ? port : fallback
}

const jwtSecret = process.env.JWT_SECRET
if (!jwtSecret?.trim()) {
  throw new Error('JWT_SECRET is required. Set it in the process environment before starting the API.')
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: parsePort(process.env.PORT, 3000),
  jwtSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '15m',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:3000',
}
