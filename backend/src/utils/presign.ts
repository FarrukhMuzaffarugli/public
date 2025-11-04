import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client } from "../config/aws";
import { appEnv } from "../config/env";
import { cdnUrl } from "./cdn";

export const presignUpload = async (
  key: string,
  contentType: string
): Promise<{ url: string; key: string; publicUrl: string }> => {
  const command = new PutObjectCommand({
    Bucket: appEnv.aws.bucket,
    Key: key,
    ContentType: contentType,
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn: 300 });

  return {
    url,
    key,
    publicUrl: cdnUrl(key),
  };
};
