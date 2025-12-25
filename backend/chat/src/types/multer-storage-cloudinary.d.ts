declare module "multer-storage-cloudinary" {
  import { StorageEngine } from "multer";
  import { v2 as cloudinary } from "cloudinary";

  interface CloudinaryStorageOptions {
    cloudinary: typeof cloudinary;
    params?: {
      folder?: string;
      format?:
        | string
        | ((req: Express.Request, file: Express.Multer.File) => string);
      public_id?: (req: Express.Request, file: Express.Multer.File) => string;
      allowed_formats?: string[];
      transformation?: Array<{
        width?: number;
        height?: number;
        crop?: string;
        quality?: string | number;
        [key: string]: any;
      }>;
      [key: string]: any;
    };
  }

  function CloudinaryStorage(options: CloudinaryStorageOptions): StorageEngine;

  export = CloudinaryStorage;
}
