"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSignedUrl = void 0;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
// Ensure region is a string
const region = process.env.AWS_REGION ?? "";
if (!region) {
    throw new Error("AWS_REGION is not set in environment variables");
}
const s3 = new client_s3_1.S3Client({ region });
const getSignedUrl = async (key, expiresIn) => {
    const bucketName = process.env.AWS_BUCKET_NAME ?? "";
    if (!bucketName) {
        throw new Error("AWS_BUCKET_NAME is not set in environment variables");
    }
    const command = new client_s3_1.GetObjectCommand({
        Bucket: bucketName,
        Key: key
    });
    return (0, s3_request_presigner_1.getSignedUrl)(s3, command, { expiresIn });
};
exports.getSignedUrl = getSignedUrl;
//# sourceMappingURL=storageService.js.map