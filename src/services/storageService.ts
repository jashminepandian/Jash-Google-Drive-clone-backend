import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl as awsGetSignedUrl } from '@aws-sdk/s3-request-presigner';

// Ensure region is a string
const region = process.env.AWS_REGION ?? "";
if (!region) {
  throw new Error("AWS_REGION is not set in environment variables");
}

const s3 = new S3Client({ region });

export const getSignedUrl = async (key: string, expiresIn: number) => {
  const bucketName = process.env.AWS_BUCKET_NAME ?? "";
  if (!bucketName) {
    throw new Error("AWS_BUCKET_NAME is not set in environment variables");
  }

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: key
  });

  return awsGetSignedUrl(s3, command, { expiresIn });
};
