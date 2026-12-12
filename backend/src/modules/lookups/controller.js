import { listOfficeTypes as getOfficeTypes, listRoles as getRoles, listCollegesForAuth } from './service.js';

export async function listOfficeTypes(_req, res, next) {
  try {
    res.status(200).json(await getOfficeTypes());
  } catch (err) {
    next(err);
  }
}

export async function listRoles(_req, res, next) {
  try {
    res.status(200).json(await getRoles());
  } catch (err) {
    next(err);
  }
}

export async function listCollegeLookup(req, res, next) {
  try {
    res.status(200).json(await listCollegesForAuth(req.auth));
  } catch (err) {
    next(err);
  }
}
