import { S3Client } from "@aws-sdk/client-s3";
import { appEnv } from "./env";

export const s3Client = new S3Client({
  region: appEnv.aws.region,
  credentials: {
    accessKeyId: appEnv.aws.accessKeyId,
    secretAccessKey: appEnv.aws.secretAccessKey,
  },
});
