// validate(schema, 'body' | 'query') parses the input with zod and replaces it
// with the cleaned result (trimmed strings, real Dates, defaults applied).
// Zod errors are turned into a 400 by the error handler.
const validate = (schema, source = 'body') => (req, res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) return next(result.error);
  if (source === 'query') {
    // req.query is read-only in newer Express, so keep the parsed copy separately
    req.validatedQuery = result.data;
  } else {
    req[source] = result.data;
  }
  next();
};

module.exports = validate;
