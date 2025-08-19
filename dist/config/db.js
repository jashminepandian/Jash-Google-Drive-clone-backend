"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.pool = void 0;
const pg_1 = require("pg");
exports.pool = new pg_1.Pool({
    user: "your_db_user",
    host: "your_db_host",
    database: "your_db_name",
    password: "your_db_password",
    port: 5432,
    ssl: { rejectUnauthorized: false }
});
//# sourceMappingURL=db.js.map