import { AuthUser } from '@repo/contract';

export interface AuthedRequest extends Request {
  user?: AuthUser;
}