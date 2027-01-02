import winston from "winston";
import { getCorrelationId } from "../middlewares/correlationIdMiddleware.js";
import DailyRotateFile from "winston-daily-rotate-file";

const { combine, timestamp, printf, colorize, errors } = winston.format;

const consoleFormat = combine(
    colorize(),
    timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
    errors({ stack: true }),
    printf(({ level, message, timestamp, ...metaData }) => {
        const metaDataString = Object.keys(metaData).length ? JSON.stringify(metaData) : "";
        const correlationId = getCorrelationId();
        const output = `[${level}]: ${message} ${timestamp} [Correlation-ID: ${correlationId}] data: ${metaDataString}`;
        return output;
    })
)

const jsonLogFormat = combine(
    timestamp({ format: "MM-DD-YYYY HH:mm:ss" }),
    errors({ stack: true }),
    // json(),
    printf(({ level, message, timestamp, ...metaData }) => {
        const output = {
            level,
            message,
            timestamp,
            correlationId: getCorrelationId(),
            data: Object.keys(metaData).length ? metaData : "No meta data available"
        }
        return JSON.stringify(output); // printf expects a string to be returned, so we convert the output object to a JSON string
    })

)


const Logger = winston.createLogger({

    transports: [
        new winston.transports.Console({
            format: consoleFormat
        }),
        // combined logs
        new DailyRotateFile({
            filename: "logs/combined-logs/combined-%DATE%.log",
            datePattern: 'YYYY-MM-DD-HH',
            maxSize: '20m',
            maxFiles: '14d',
            format: jsonLogFormat,
        }),
        // error logs
        new DailyRotateFile({
            filename: "logs/error-logs/error-%DATE%.log",
            datePattern: 'YYYY-MM-DD-HH',
            level: 'error',
            maxSize: '20m',
            maxFiles: '14d',
            format: jsonLogFormat,
        }),

    ]
})