import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

export const revalidate = 3600; // ISR: refresh every hour

export async function GET() {
  try {
    let allObjects = [];
    let continuationToken = undefined;

    // Paginate through all objects (S3 returns max 1000 per call)
    do {
      const command = new ListObjectsV2Command({
        Bucket: process.env.R2_BUCKET_NAME,
        ContinuationToken: continuationToken,
      });
      const response = await s3.send(command);
      if (response.Contents) {
        allObjects = allObjects.concat(response.Contents);
      }
      continuationToken = response.NextContinuationToken;
    } while (continuationToken);

    const files = allObjects
      .filter((obj) => obj.Size > 0) // skip "folder" markers
      .map((obj) => ({
        key: obj.Key,
        name: decodeURIComponent(obj.Key.split("/").pop().replace(/\.[^/.]+$/, "").replace(/[-_]/g, " ")),
        size: obj.Size,
        lastModified: obj.LastModified,
        downloadUrl: `${process.env.R2_PUBLIC_URL}/${encodeURIComponent(obj.Key)}`,
        extension: obj.Key.split(".").pop().toLowerCase(),
      }));

    return NextResponse.json({ files, total: files.length });
  } catch (error) {
    console.error("R2 list error:", error);
    return NextResponse.json({ error: "Failed to fetch files" }, { status: 500 });
  }
}
