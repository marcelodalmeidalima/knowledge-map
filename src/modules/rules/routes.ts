import { Router } from 'express';
import { requireAuth } from '@/shared/middlewares/requireAuth';
import { requireProfile } from '@/shared/middlewares/requireProfile';
import {
  getWeights,
  putWeights,
  getKnowledgeLevels,
  postKnowledgeLevel,
  putKnowledgeLevel,
  deleteKnowledgeLevel,
  getThreshold,
  putThreshold,
  getHealthRanges,
  putHealthRanges,
} from './controller';

const rulesRouter = Router();

rulesRouter.use(requireAuth, requireProfile('Admin'));

// Weight Options
rulesRouter.get('/weights', getWeights);
rulesRouter.put('/weights', putWeights);

// Knowledge Level Options — parameterized by :type (tech | business)
rulesRouter.get('/knowledge-levels/:type', getKnowledgeLevels);
rulesRouter.post('/knowledge-levels/:type', postKnowledgeLevel);
rulesRouter.put('/knowledge-levels/:type/:id', putKnowledgeLevel);
rulesRouter.delete('/knowledge-levels/:type/:id', deleteKnowledgeLevel);

// Coverage Thresholds — parameterized by :type (tech | business)
rulesRouter.get('/thresholds/:type', getThreshold);
rulesRouter.put('/thresholds/:type', putThreshold);

// Health Ranges
rulesRouter.get('/health-ranges', getHealthRanges);
rulesRouter.put('/health-ranges', putHealthRanges);

export default rulesRouter;
