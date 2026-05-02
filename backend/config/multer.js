import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { SUPPORTED_DOCUMENT_EXTENSIONS, SUPPORTED_DOCUMENT_MIME_TYPES } from '../utils/documentTypes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, '../uploads/documents');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  }
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype || '';

  console.log(`[Multer] Upload attempt - name: "${file.originalname}", mime: "${mime}", ext: "${ext}"`);

  const extAllowed = SUPPORTED_DOCUMENT_EXTENSIONS.has(ext);
  const mimeAllowed = SUPPORTED_DOCUMENT_MIME_TYPES.has(mime);

  console.log(`[Multer] extAllowed: ${extAllowed}, mimeAllowed: ${mimeAllowed}`);

  if (extAllowed || mimeAllowed) {
    cb(null, true);
  } else {
    cb(new Error('Unsupported file type. Allowed: ' + [...SUPPORTED_DOCUMENT_EXTENSIONS].join(', ')));
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10485760
  }
});

export default upload;
