// Wraps async controllers: any thrown error goes to next(err) -> errorHandler
// (same idea as asyncWrapper in the previous project)
export const catchAsync = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
