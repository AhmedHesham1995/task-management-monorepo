import { Router } from 'express';
import * as projectController from '../controllers/project.controller';
import { protect } from '../middlewares/auth.middleware';
import { projectTaskRouter } from './task.routes';
import validate from '../middlewares/validate';
import { createProjectSchema, updateProjectSchema } from '../validations/project.validation';

const router = Router();

router.use(protect);

// Nested routes: forward to projectTaskRouter
router.use('/:projectId/tasks', projectTaskRouter);

router.route('/')
  .get(projectController.getProjects)
  .post(validate(createProjectSchema), projectController.createProject);

router.route('/:id')
  .get(projectController.getProject)
  .patch(validate(updateProjectSchema), projectController.updateProject)
  .delete(projectController.deleteProject);

export default router;
