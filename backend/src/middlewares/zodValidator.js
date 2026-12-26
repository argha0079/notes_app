import ZodError from "../utils/errors/zod-error.js";

export function validate(schema) {
    return (req, res, next) => {
        const result = schema.safeParse(req.body);
        if (!result.success) {
            throw new ZodError(result.error);
        }
        req.body = result.data;
        next();
    };
}
