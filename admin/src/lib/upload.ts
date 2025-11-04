import { api } from "./api";

type PresignResponse = {
  url: string;
  key: string;
  publicUrl: string;
};

const sanitizeFilename = (filename: string) =>
  filename
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-");

export const uploadAsset = async (file: File, folder = "uploads"): Promise<PresignResponse> => {
  const safeName = sanitizeFilename(file.name);
  const key = `${folder}/${Date.now()}-${safeName}`;

  const { data } = await api.post<PresignResponse>("/upload/presign", {
    key,
    contentType: file.type,
  });

  const response = await fetch(data.url, {
    method: "PUT",
    headers: {
      "Content-Type": file.type,
    },
    body: file,
  });

  if (!response.ok) {
    throw new Error("Failed to upload to S3");
  }

  return data;
};
