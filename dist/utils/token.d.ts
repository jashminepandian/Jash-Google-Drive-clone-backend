import { StringValue } from 'ms';
interface JwtPayload {
    userId: string;
    email?: string;
}
export declare function signAccessToken(payload: JwtPayload, expiresIn?: number | StringValue): string;
export declare function verifyAccessToken(token: string): JwtPayload | null;
export declare function generateRandomToken(): string;
export {};
//# sourceMappingURL=token.d.ts.map