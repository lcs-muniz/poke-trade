const multer = require('multer');

const TIPOS_PERMITIDOS = [
    'image/jpeg',
    'image/png',
    'image/webp',
    'video/mp4',
    'video/webm',
    'video/quicktime'
];

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        files: 5,
        fileSize: 50 * 1024 * 1024 // 50 MB por arquivo
    },
    fileFilter: (req, file, cb) => {
        if (!TIPOS_PERMITIDOS.includes(file.mimetype)) {
            return cb(new Error('Formato inválido. Envie JPG, PNG, WEBP, MP4, WEBM ou MOV.'));
        }
        cb(null, true);
    }
});

const uploadMidias = (req, res, next) => {
    upload.array('midias', 5)(req, res, (err) => {
        if (!err) return next();

        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ erro: 'Cada arquivo deve ter no máximo 50 MB.' });
            }
            if (err.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({ erro: 'Limite máximo de 5 arquivos por anúncio (4 fotos + 1 vídeo).' });
            }
            return res.status(400).json({ erro: `Erro no envio de arquivos: ${err.message}` });
        }

        return res.status(400).json({ erro: err.message || 'Erro ao processar arquivos enviados.' });
    });
};

module.exports = { uploadMidias };