import { Router } from 'express';
import { create, getAll, getOne, update, remove } from './issues.controller';
import { authenticate, authorize } from '../../middleware/auth';
import { requireFields, validateIssueType, validateIssueStatus, validateDescriptionLength, validateTitleLength } from '../../middleware/validate';

const router = Router();

router.get('/', getAll);
router.get('/:id', getOne);

router.use(authenticate);

router.post('/', requireFields(['title', 'description', 'type']), validateIssueType, validateTitleLength, validateDescriptionLength, create);
router.patch('/:id', validateIssueType, validateIssueStatus, validateTitleLength, validateDescriptionLength, update);
router.delete('/:id', authorize('maintainer'), remove);

export default router;