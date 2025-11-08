const express = require('express');
const router = express.Router();
const deptHeadController = require('../controllers/deptHeadController');

router.get('/', deptHeadController.getAllDeptHeads);
router.get('/:hodId', deptHeadController.getDeptHeadById);
router.post('/', deptHeadController.createDeptHead);
router.put('/:hodId', deptHeadController.updateDeptHead);
router.delete('/:hodId', deptHeadController.deleteDeptHead);

module.exports = router;