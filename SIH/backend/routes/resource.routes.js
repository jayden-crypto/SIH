import express from 'express';
import { getResources, getResourcesByCategory } from '../controllers/resource.controller.js';

const router = express.Router();

// Public routes (no authentication required for resources)
router.get('/', getResources);
router.get('/:category', getResourcesByCategory);

export default router;
