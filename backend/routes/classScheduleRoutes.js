const express = require('express');
const router = express.Router();
const classScheduleController = require('../controllers/classScheduleController');

router.get('/', classScheduleController.getAllSchedules);
router.get('/:id', classScheduleController.getScheduleById);
router.post('/', classScheduleController.createSchedule);
router.put('/:id', classScheduleController.updateSchedule);
router.delete('/:id', classScheduleController.deleteSchedule);

module.exports = router;