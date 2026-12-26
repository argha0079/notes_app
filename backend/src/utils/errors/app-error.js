import { StatusCodes } from "http-status-codes";

class AppError extends Error {
    constructor(
        name = "AppError",
        message = "Something went wrong",
        explanation = "Application error",
        statusCode = StatusCodes.INTERNAL_SERVER_ERROR,
        code = "APP_ERROR",
    ) {
        super(message);
        this.name = name;
        this.explanation = explanation;
        this.statusCode = statusCode;
        this.code = code;
    }
}
export default AppError;
