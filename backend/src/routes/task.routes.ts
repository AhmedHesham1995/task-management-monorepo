import { Router } from 'express';
import * as taskController from '../controllers/task.controller';
import { protect } from '../middlewares/auth.middleware';
import validate from '../middlewares/validate';
import { createTaskSchema, updateTaskSchema } from '../validations/task.validation';

// Router for project-nested tasks: /projects/:projectId/tasks
export const projectTaskRouter = Router({ mergeParams: true });
projectTaskRouter.use(protect);
projectTaskRouter.route('/')
  .get(taskController.getTasks)
  .post(validate(createTaskSchema), taskController.createTask);

// Router for direct task operations: /tasks/:id
const taskRouter = Router();
taskRouter.use(protect);
taskRouter.route('/:id')
  .get(taskController.getTask)
  .patch(validate(updateTaskSchema), taskController.updateTask)
  .delete(taskController.deleteTask);

export default taskRouter;
