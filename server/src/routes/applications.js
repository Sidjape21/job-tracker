const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middleware/validate');
const {
  createApplicationSchema,
  updateApplicationSchema,
  listQuerySchema,
} = require('../validators/schemas');
const ctrl = require('../controllers/applicationController');

// Fixed paths must be declared before '/:id' or "stats" would be read as an id.
router.get('/stats', asyncHandler(ctrl.stats));
router.get('/follow-ups', asyncHandler(ctrl.followUps));

router.get('/', validate(listQuerySchema, 'query'), asyncHandler(ctrl.list));
router.post('/', validate(createApplicationSchema), asyncHandler(ctrl.create));
router.get('/:id', asyncHandler(ctrl.getOne));
router.patch('/:id', validate(updateApplicationSchema), asyncHandler(ctrl.update));
router.delete('/:id', asyncHandler(ctrl.remove));

module.exports = router;
