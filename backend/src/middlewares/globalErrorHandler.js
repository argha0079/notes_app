import { StatusCodes } from "http-status-codes";
import PrismaError from "../utils/errors/prisma-error.js";

const errorHandler = (error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    let handledError = error;
    if (!(error instanceof PrismaError) && error?.name?.startsWith("Prisma")) {
        handledError = new PrismaError(error);
    }
    console.error({
        name: handledError.name,
        message: handledError.message,
        stack: handledError.stack,
        path: req.originalUrl,
    });

    res.status(handledError.statusCode || StatusCodes.INTERNAL_SERVER_ERROR).json({
        success: false,
        error: {
            code: handledError.code || "INTERNAL_SERVER_ERROR",
            message: handledError.message,
        },
        ...(handledError.errors?.length ? { details: handledError.errors } : {}),
    });
};

export default errorHandler;
