import { STUDY_LEVEL, MODALITY } from '../../config/constants.js';
import { Errors } from '../../utils/errors.js';
import {
  listFormsForStudent,
  suggestFormForContext,
  getFormDefinitionForStudent,
} from './service.js';

export async function listForms(req, res, next) {
  try {
    const items = await listFormsForStudent(req.auth.userId);
    res.status(200).json(items);
  } catch (err) {
    next(err);
  }
}

export function suggestForm(req, res, next) {
  try {
    const { level, modality } = req.query;
    if (
      !Object.values(STUDY_LEVEL).includes(level) ||
      !Object.values(MODALITY).includes(modality)
    ) {
      throw Errors.validation('Valid level and modality query parameters are required.', [
        { field: 'level', message: 'Expected UNDERGRADUATE or GRADUATE' },
        { field: 'modality', message: 'Expected REGULAR or EVENING' },
      ]);
    }
    res.status(200).json(suggestFormForContext({ level, modality }));
  } catch (err) {
    next(err);
  }
}

export async function getFormDefinition(req, res, next) {
  try {
    const def = await getFormDefinitionForStudent(req.auth.userId, req.params.typeCode);
    res.status(200).json(def);
  } catch (err) {
    next(err);
  }
}
