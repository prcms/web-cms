import { getHealthStatus } from './service.js';

export async function getHealth(_req, res, next) {
  try {
    const payload = await getHealthStatus();
    res.status(200).json(payload);
  } catch (err) {
    next(err);
  }
}
