import { StatusCodes } from "http-status-codes";

class ZodError extends Error {
    constructor(
        error,
        message = "Validation failed",
        explanation = "One or more request fields failed schema validation",
        statusCode = StatusCodes.BAD_REQUEST,
    ) {
        super(message);
        this.name = "ZodError";
        this.message = message;
        this.explanation = explanation;
        this.statusCode = statusCode;
        this.code = "VALIDATION_ERROR";
        this.errors = Array.isArray(error?.issues)
            ? error.issues.map((issue) => ({
                  field: issue.path.join("."),
                  message: issue.message,
                  code: issue.code,
              }))
            : [];
    }
}

export default ZodError;
