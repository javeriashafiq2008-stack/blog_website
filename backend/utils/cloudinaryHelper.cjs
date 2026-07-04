const cloudinary = require("cloudinary").v2;

const extractPublicId = (url) => {
    if (!url || typeof url !== "string" || !url.includes("cloudinary.com")) {
        return null;
    }
    try {
        const withoutQuery = url.split("?")[0];
        const parts = withoutQuery.split("/");
        const uploadIndex = parts.indexOf("upload");
        if (uploadIndex === -1) return null;
        const pathParts = parts.slice(uploadIndex + 1);
        const startIndex = pathParts[0]?.match(/^v\d+$/) ? 1 : 0;
        const publicIdWithExt = pathParts.slice(startIndex).join("/");
        return publicIdWithExt.replace(/\.[^/.]+$/, "");
    } catch {
        return null;
    }
};

const deleteFromCloudinary = async (url) => {
    const publicId = extractPublicId(url);
    if (!publicId) return;
    try {
        await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (err) {
        console.error("Cloudinary delete failed:", err.message);
    }
};

module.exports = { extractPublicId, deleteFromCloudinary };
