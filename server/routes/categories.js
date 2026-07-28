import express from 'express'; import Category from '../models/Category.js'; import { protect, allow } from '../middleware/auth.js'; import asyncHandler from '../utils/asyncHandler.js';
const router = express.Router();
router.get('/', asyncHandler(async (_req, res) => res.json({ categories: await Category.find().sort('name') })));
router.post('/', protect, allow('admin'), asyncHandler(async (req, res) => res.status(201).json({ category: await Category.create(req.body) })));
router.put('/:id', protect, allow('admin'), asyncHandler(async (req, res) => { const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }); if (!category) return res.status(404).json({ message: 'Category not found.' }); res.json({ category }); }));
router.delete('/:id', protect, allow('admin'), asyncHandler(async (req, res) => { await Category.findByIdAndDelete(req.params.id); res.status(204).end(); }));
export default router;
