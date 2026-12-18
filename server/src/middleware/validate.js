// middleware/validate.js: checks req.body / req.query / req.params against a Zod schema.
// Usage in a route: router.post('/register', validate(registerSchema), register)
//
// If the data is invalid, Zod throws a ZodError and Express sends it to errorHandler.
// If it is valid, we replace the original data with the cleaned version
// (trimmed strings, numbers converted from text, unknown fields removed).
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const cleanData = schema.parse(req[source]);

    // In Express 5, req.query is read-only, so it has to be redefined instead of assigned.
    Object.defineProperty(req, source, { value: cleanData, writable: true });
    next();
  };
}

module.exports = validate;
