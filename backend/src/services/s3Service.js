const crypto = require('crypto');
const path = require('path');
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const AppError = require('../utils/AppError');

const s3Client = new S3Client({
    region: process.env.AWS_REGION,
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID || '',
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || ''
    }
});

const BUCKET = process.env.AWS_S3_BUCKET;
const REGION = process.env.AWS_REGION;

const validarCredenciaisS3 = () => {
    if (!BUCKET || !REGION || !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
        throw new AppError('Credenciais da AWS S3 não configuradas no servidor (.env).', 500);
    }
};

const uploadMidiasCarta = async (files = []) => {
    if (!files.length) return [];
    validarCredenciaisS3();

    const imagens = files.filter((f) => f.mimetype.startsWith('image/'));
    const videos = files.filter((f) => f.mimetype.startsWith('video/'));

    if (imagens.length > 4) {
        throw new AppError('Envie no máximo 4 imagens da carta física.', 400);
    }
    if (videos.length > 1) {
        throw new AppError('Envie no máximo 1 vídeo por anúncio.', 400);
    }

    const uploads = files.map(async (file) => {
        const ehVideo = file.mimetype.startsWith('video/');
        const ext = path.extname(file.originalname) || (ehVideo ? '.mp4' : '.jpg');
        const key = `cartas/${crypto.randomUUID()}${ext.toLowerCase()}`;

        await s3Client.send(
            new PutObjectCommand({
                Bucket: BUCKET,
                Key: key,
                Body: file.buffer,
                ContentType: file.mimetype
            })
        );

        return {
            url: `https://${BUCKET}.s3.${REGION}.amazonaws.com/${key}`,
            tipo: ehVideo ? 'video' : 'imagem',
            key
        };
    });

    return await Promise.all(uploads);
};

const removerMidiasCarta = async (midias = []) => {
    if (!Array.isArray(midias) || !midias.length || !BUCKET) return;

    await Promise.allSettled(
        midias
            .filter((m) => m?.key)
            .map((m) =>
                s3Client.send(
                    new DeleteObjectCommand({
                        Bucket: BUCKET,
                        Key: m.key
                    })
                )
            )
    );
};

module.exports = {
    uploadMidiasCarta,
    removerMidiasCarta
};