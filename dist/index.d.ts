import { PrismaClient } from './generated/prisma';
declare global {
    namespace Express {
        interface Request {
            prisma: PrismaClient;
            user?: {
                id: string;
                email?: string;
            };
        }
    }
}
import './config/passport';
declare const app: import("express-serve-static-core").Express;
export default app;
//# sourceMappingURL=index.d.ts.map