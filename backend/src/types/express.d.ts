import { JwtPayload } from "jsonwebtoken";

declare global {
  namespace Express {
    // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
    interface Request {
      auth?: {
        id: string;
        roles: string[];
      };
      tokenPayload?: JwtPayload & { sub: string; roles: string[] };
    }
  }
}

export {};
