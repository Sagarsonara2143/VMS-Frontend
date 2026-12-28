export function success(data, options) {
  return Response.json({ success: true, message: 'Operation completed successfully.', data }, options)
}

export function failure(status, code, errors = {}) {
  return Response.json({
    success: false, message: 'Request failed.', data: { code, errors, request_id: 'test-reference' },
  }, { status })
}
