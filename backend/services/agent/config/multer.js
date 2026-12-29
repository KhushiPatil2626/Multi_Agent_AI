import fs from "fs"
import path from "path"
import { randomUUID } from "crypto"
import multer from "multer"
const uploadDir = path.resolve("./temp");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination(req, file, cb) {
        cb(null, uploadDir);

    },
    filename(req, file, cb) {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${randomUUID()}${extension}`);
    }
})

const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const isPowerPoint = [".ppt", ".pptx"].includes(extension)
        || ["application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation"].includes(file.mimetype);
    if (file.mimetype === "application/pdf" || file.mimetype.startsWith("image/") || isPowerPoint) {
        cb(null, true);
    } else {
        cb(new Error("Only PDF, PowerPoint, and image files are allowed."));
    }
}

export default multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 20 * 1024 * 1024,
        fieldSize: 1024 * 1024,
    },
})