import { getStudentDashboardData } from './service.js';

export async function getStudentDashboard(req, res, next) {
  try {
    res.status(200).json(await getStudentDashboardData(req.auth));
  } catch (err) {
    next(err);
  }
}
