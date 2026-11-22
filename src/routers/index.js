import { Router } from 'express';
import tiresRouter from './tires.js';
import authRouter from './auth.js';

import sitemapRouter from './sitemap.js';

const router = Router();
router.use('/tires', tiresRouter);
router.use('/auth', authRouter);

router.use('/sitemap.xml', sitemapRouter);

export default router;
