const cloudinary = require('cloudinary').v2;
const { Readable } = require('stream');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

async function uploadAndSign(pdfBuffer, filename) {
  const publicId = `docstream/statements/${filename.replace('.pdf', '')}`;

  const uploadResult = await new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: 'raw',
        public_id:     publicId,
        format:        'pdf',
        type:          'upload',
        access_mode:   'public',
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );

    Readable.from(Buffer.from(pdfBuffer)).pipe(uploadStream);
  });

  return {
    signedUrl: uploadResult.secure_url + '?dl=1',
    key:       uploadResult.public_id,
  };
}

module.exports = { uploadAndSign };
