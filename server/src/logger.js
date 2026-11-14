import winston from "winston";

const { combine, timestamp, printf, colorize, label }  = winston.format;

// TODO: Insert level into log message. 
// Now i can't do there is problem in its display:
// ```
// 2026-02 - 27 16: 29: 25[[32minfo[39m]: Server is OK at http://localhost:4440
// 2026-02 - 27 16: 29: 25[[32minfo[39m]: API documentation available at http://localhost:4440/api-docs
// 2026-02 - 27 16: 29: 25[[32minfo[39m]: MongoDB is up and okay
// ```
const pettyLogFormat = printf(({ level, message, label, timestamp }) => {
    return `${timestamp} [${label}]: ${message}`;
});

const appLogger = winston.createLogger({
    level: 'info',
    format: combine(
        colorize(),
        // TODO: Delete backend label. This logger 
        // work only for backend (server side). It
        // doesn't have any relation to client side.
        label({ label: 'backend' }),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        pettyLogFormat
    ),
    defaultMeta: { service: 'user-service' },
    transports: [
        new winston.transports.File({ filename: 'general.log' }),
    ],
});

export default appLogger;