import { AppError } from '../errors/AppError.js';
import { t } from '../utils/i18n.js';

// Usage in routes: router.post('/login', validate(loginSchema), controller.login)
// The schema looks like: z.object({ body, query, params })
// Clean data is saved in req.validated -> controllers read from it (not from req.body)
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    // Zod messages are i18n keys like "validation.invalidEmail"
    const details = result.error.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: t(req.lang, issue.message),
    }));
    return next(new AppError('VALIDATION_FAILED', { details }));
  }

  req.validated = result.data;
  next();
};
