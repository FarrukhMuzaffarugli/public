import { appEnv } from "../config/env";

export const cdnUrl = (key: string): string => {
  if (!key) {
    return key;
  }

  if (appEnv.aws.cloudfrontDomain) {
    return `https://${appEnv.aws.cloudfrontDomain.replace(/\/$/, "")}/${key}`;
  }

  return `https://${appEnv.aws.bucket}.s3.${appEnv.aws.region}.amazonaws.com/${key}`;
};
