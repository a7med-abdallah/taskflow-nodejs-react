// Every success response has the same shape: { status: 'success', data }
export function sendSuccess(res, data, statusCode = 200) {
  return res.status(statusCode).json({ status: 'success', data });
}
