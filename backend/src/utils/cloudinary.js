// src/utils/cloudinary.js
const cloudinary = require('cloudinary').v2;
const fs = require('fs'); // Built-in Node.js module to manage file system

cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME, 
  api_key: process.env.CLOUDINARY_API_KEY, 
  api_secret: process.env.CLOUDINARY_API_SECRET 
});

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath) return null;
        
        // Upload the file to Cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto" // Automatically detects if it is an image or video
        });

        // File has been uploaded successfully, remove it from local server
        fs.unlinkSync(localFilePath);
        return response;

    } catch (error) {
        // If upload fails, remove the corrupted/failed file from local server
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        return null;
    }
}

module.exports = { uploadOnCloudinary };