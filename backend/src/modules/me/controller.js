import { getMyProfile as getProfileSvc, updateMyProfile as updateProfileSvc } from './service.js';

export async function getMyProfile(req, res, next) {
  try {
    const profile = await getProfileSvc(req.auth);
    res.status(200).json(profile);
  } catch (err) {
    next(err);
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const profile = await updateProfileSvc(req.auth, req.body);
    res.status(200).json(profile);
  } catch (err) {
    next(err);
  }
}
