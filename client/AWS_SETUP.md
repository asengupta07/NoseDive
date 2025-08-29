# AWS S3 Setup for Profile Picture Uploads

## Required Environment Variables

Add these to your `.env.local` file:

```bash
# AWS S3 Configuration
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_here
AWS_SECRET_ACCESS_KEY=your_secret_key_here
AWS_S3_BUCKET_NAME=your_bucket_name_here
```

## AWS S3 Bucket Setup

1. **Create an S3 Bucket:**

   - Go to AWS S3 Console
   - Create a new bucket with a unique name
   - Choose your preferred region
   - Keep default settings for now

2. **Configure CORS (Cross-Origin Resource Sharing):**
   Add this CORS configuration to your S3 bucket:

   ```json
   [
     {
       "AllowedHeaders": ["*"],
       "AllowedMethods": ["GET", "PUT", "POST"],
       "AllowedOrigins": ["http://localhost:3000", "https://yourdomain.com"],
       "ExposeHeaders": []
     }
   ]
   ```

3. **Bucket Policy for Public Read Access:**

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Sid": "PublicReadGetObject",
         "Effect": "Allow",
         "Principal": "*",
         "Action": "s3:GetObject",
         "Resource": "arn:aws:s3:::your-bucket-name/*"
       }
     ]
   }
   ```

4. **IAM User Setup:**
   - Create an IAM user with programmatic access
   - Attach the `AmazonS3FullAccess` policy (or create a custom policy with minimal permissions)
   - Copy the Access Key ID and Secret Access Key to your `.env.local`

## Security Notes

- The bucket policy allows public read access to uploaded images
- Consider implementing signed URLs for private images if needed
- Rotate your AWS keys regularly
- Use IAM roles instead of access keys in production

## File Upload Flow

1. User selects an image file
2. Frontend requests a presigned URL from `/api/upload`
3. Backend validates file and generates S3 presigned URL
4. Frontend uploads directly to S3 using the presigned URL
5. S3 returns the public URL for the uploaded image
6. Image URL is saved to the database and form
