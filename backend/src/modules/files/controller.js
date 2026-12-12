import { loadAuthorizedFile } from './service.js';

export async function getFile(req, res, next) {
  try {
    const fileId = Number(req.params.fileId);
    const { bytes, mimeType, originalName } = await loadAuthorizedFile(fileId, req.auth);
    res.setHeader('Content-Type', mimeType);
    res.setHeader('Content-Disposition', `inline; filename="${originalName}"`);
    res.status(200).send(bytes);
  } catch (err) {
    next(err);
  }
}
