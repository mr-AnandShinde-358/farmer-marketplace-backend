import imagekit from "../config/imagekit.config";

export interface UploadedImage {
  url: string;
  fileId: string;
  thumbnailUrl: string;
}

const uploadSingleImage = async (
  fileBuffer: Buffer,
  fileName: string,
  folder: string = "farm-connect/products"
): Promise<UploadedImage> => {
  const base64 = fileBuffer.toString("base64");

  

  const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 8)}-${fileName}`;

  const response = await imagekit.upload({
    file: base64,
    fileName: uniqueName,
    folder,
    overwriteFile: false,
  });

  const thumbnailUrl = imagekit.url({
    src: response.url,
  });

  return {
    url: response.url,
    fileId: response.fileId,
    thumbnailUrl,
  };
};

export const uploadProductImages = async (
  files: Express.Multer.File[]
): Promise<UploadedImage[]> => {
  const results = await Promise.allSettled(
    files.map((file) => {
      return uploadSingleImage(file.buffer, file.originalname);
    })
  );

  const uploaded: UploadedImage[] = [];
  const failed = results.some((result, i) => {
    if (result.status === "fulfilled") {
      uploaded.push(result.value);
      return false;
    }
    console.error(`Image ${files?.[i]?.originalname} upload failed:`, result.reason);
    return true;
  });

  if (failed) {
    await Promise.allSettled(
      uploaded.map((img) => imagekit.deleteFile(img.fileId))
    );
    throw new Error("One or more images failed to upload. All uploads rolled back.");
  }

  return uploaded;
};

export const deleteProductImages = async (fileIds: string[]): Promise<void> => {
  await Promise.allSettled(fileIds.map((id) => imagekit.deleteFile(id)));
};