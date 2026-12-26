import { StatusCodes } from "http-status-codes";

class ServiceError extends Error {
    constructor(
        message = "Something Went Wrong",
        explanation = "Service layer error",
        statusCode = StatusCodes.INTERNAL_SERVER_ERROR,
        code = "SERVICE_ERROR",
    ) {
        super(message);
        this.name = "ServiceError";
        this.explanation = explanation;
        this.statusCode = statusCode;
        this.code = code;
    }
}
export default ServiceError;
