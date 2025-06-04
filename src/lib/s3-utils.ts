import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

// S3 Client for deleting images
export const getS3Client = () => {
  if (
    !process.env.AWS_REGION ||
    !process.env.AWS_ACCESS_KEY_ID ||
    !process.env.AWS_SECRET_ACCESS_KEY
  ) {
    return null;
  }

  return new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
};

// Function to delete image from S3
export const deleteImageFromS3 = async (imageUrl: string): Promise<boolean> => {
  try {
    const s3Client = getS3Client();
    if (!s3Client || !process.env.AWS_BUCKET_NAME) {
      console.warn("S3 configuration not available, skipping image deletion");
      return false;
    }

    // Extract the key from the S3 URL
    // URL format: https://bucket-name.s3.region.amazonaws.com/path/to/file
    const url = new URL(imageUrl);
    const key = url.pathname.substring(1); // Remove leading slash

    // Verify this is our S3 bucket
    const expectedHost = `${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com`;
    if (url.host !== expectedHost) {
      console.warn(`Image URL is not from our S3 bucket: ${imageUrl}`);
      return false;
    }

    const deleteCommand = new DeleteObjectCommand({
      Bucket: process.env.AWS_BUCKET_NAME,
      Key: key,
    });

    await s3Client.send(deleteCommand);
    console.log(`Successfully deleted image from S3: ${key}`);
    return true;
  } catch (error) {
    console.error(`Failed to delete image from S3: ${imageUrl}`, error);
    return false;
  }
};

// Function to delete multiple images from S3
export const deleteImagesFromS3 = async (
  imageUrls: string[]
): Promise<{ success: number; failed: number }> => {
  if (!imageUrls || imageUrls.length === 0) {
    return { success: 0, failed: 0 };
  }

  const results = await Promise.allSettled(
    imageUrls.map((url) => deleteImageFromS3(url))
  );

  const success = results.filter(
    (result) => result.status === "fulfilled" && result.value === true
  ).length;
  const failed = results.length - success;

  return { success, failed };
};

// Function to get S3 key from image URL
export const getS3KeyFromUrl = (imageUrl: string): string | null => {
  try {
    const url = new URL(imageUrl);

    // Verify this is our S3 bucket
    if (process.env.AWS_BUCKET_NAME && process.env.AWS_REGION) {
      const expectedHost = `${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com`;
      if (url.host !== expectedHost) {
        return null;
      }
    }

    return url.pathname.substring(1); // Remove leading slash
  } catch (error) {
    console.error("Invalid URL:", imageUrl);
    return null;
  }
};
