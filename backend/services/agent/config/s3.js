import { S3Client } from "@aws-sdk/client-s3";

const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
const secretAccessKey = (
    process.env.AWS_SECRET_ACCESS_KEY
    || process.env.AWS_SECRET_KEY_ID
)?.trim();

if (Boolean(accessKeyId) !== Boolean(secretAccessKey)) {
    throw new Error("Configure both AWS_ACCESS_KEY_ID and AWS_SECRET_ACCESS_KEY, or remove both to use an AWS role.");
}

export const s3 = new S3Client({
    region: process.env.AWS_REGION,
    ...(accessKeyId && secretAccessKey
        ? { credentials: { accessKeyId, secretAccessKey } }
        : {}),
});