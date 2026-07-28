import { z } from 'zod';
export const schemas = {
  register: z.object({ name: z.string().min(2).max(80), username: z.string().regex(/^[a-zA-Z0-9_]{3,30}$/), email: z.string().email(), password: z.string().min(8).regex(/[A-Z]/, 'Password needs an uppercase letter').regex(/[0-9]/, 'Password needs a number') }),
  login: z.object({ email: z.string().email(), password: z.string().min(1) }),
  blog: z.object({ title: z.string().min(5).max(160), subtitle: z.string().max(300).optional(), content: z.string().min(30), coverImage: z.string().url().or(z.literal('')).optional(), category: z.string().optional(), tags: z.array(z.string().max(30)).max(8).optional(), status: z.enum(['draft', 'published']).optional(), seoDescription: z.string().max(160).optional() }),
  comment: z.object({ blogId: z.string().optional(), content: z.string().min(1).max(2000), parentComment: z.string().optional() })
};
export const validate = schema => (req, res, next) => { const result = schema.safeParse(req.body); if (!result.success) return res.status(400).json({ message: 'Validation failed.', errors: result.error.flatten().fieldErrors }); req.body = result.data; next(); };
