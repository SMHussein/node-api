import { jwtVerify, SignJWT } from 'jose'
import { createSecretKey } from 'crypto'
import env from '../../env.ts'

type role = 'USER' | 'ADMIN'

export interface JwtPayload {
  id: string
  email: string
  username: string
  role?: role
}

export const generateToken = (payload: JwtPayload) => {
  const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8')

  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(env.JWT_EXPIRES_IN || '1d')
    .sign(secretKey)
}

export const verifyToken = async (token: string): Promise<JwtPayload> => {
  const secretKey = createSecretKey(env.JWT_SECRET, 'utf-8')
  const { payload } = await jwtVerify(token, secretKey)

  console.log(payload)

  return payload as unknown as JwtPayload
}
