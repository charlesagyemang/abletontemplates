import { S3Client, CreateMultipartUploadCommand, UploadPartCommand, CompleteMultipartUploadCommand } from "@aws-sdk/client-s3";
import { openSync, readSync, closeSync, statSync } from "fs";
import { basename } from "path";
import { config } from "dotenv";

config({ path: ".env.local" });

const file = process.argv[2];
if (!file) {
  console.error("Usage: node upload.mjs <file-path>");
  process.exit(1);
}

const key = basename(file);
const fileSize = statSync(file).size;
const PART_SIZE = 100 * 1024 * 1024; // 100MB parts

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
});

console.log(`Uploading "${key}" (${(fileSize / 1e9).toFixed(2)} GB) ...`);

const { UploadId } = await s3.send(new CreateMultipartUploadCommand({
  Bucket: process.env.R2_BUCKET_NAME,
  Key: key,
}));

const totalParts = Math.ceil(fileSize / PART_SIZE);
const parts = [];
const fd = openSync(file, "r");

for (let i = 0; i < totalParts; i++) {
  const start = i * PART_SIZE;
  const length = Math.min(PART_SIZE, fileSize - start);
  const partNumber = i + 1;

  process.stdout.write(`  Part ${partNumber}/${totalParts} ...`);

  const buf = Buffer.alloc(length);
  readSync(fd, buf, 0, length, start);

  const { ETag } = await s3.send(new UploadPartCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
    UploadId,
    PartNumber: partNumber,
    Body: buf,
  }));

  parts.push({ PartNumber: partNumber, ETag });
  console.log(` done`);
}

closeSync(fd);

await s3.send(new CompleteMultipartUploadCommand({
  Bucket: process.env.R2_BUCKET_NAME,
  Key: key,
  UploadId,
  MultipartUpload: { Parts: parts },
}));

console.log(`\nUploaded! URL: ${process.env.R2_PUBLIC_URL}/${encodeURIComponent(key)}`);
