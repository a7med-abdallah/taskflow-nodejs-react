import { resolveLang } from '../utils/i18n.js';

// Reads the Accept-Language header and saves 'en' or 'ar' in req.lang
export function localeMiddleware(req, _res, next) {
  req.lang = resolveLang(req.get('accept-language'));
  next();
}
