import type { NextConfig } from "next";

// AWS S3 hostname'leri
const getS3Hostnames = () => {
  const bucketName = process.env.AWS_BUCKET_NAME || "my-nextticaret-bucket";
  const region = process.env.AWS_REGION || "eu-north-1";

  return [
    `${bucketName}.s3.${region}.amazonaws.com`,
    `${bucketName}.s3.amazonaws.com`,
    `*.s3.${region}.amazonaws.com`,
    `*.s3.amazonaws.com`,
  ];
};

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // AWS S3 hostnames
      ...getS3Hostnames().map((hostname) => ({
        protocol: "https" as const,
        hostname,
        port: "",
        pathname: "/**",
      })),
      {
        protocol: "https",
        hostname: "via.placeholder.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
