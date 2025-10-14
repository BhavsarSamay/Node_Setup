import writeErrorLog from "../constants/errorLog.js";

export function notFoundHandler(req, res, next) {
    const error = new Error("Not Found");
    error.status = 404;
    next(error);
}

export async function globalErrorHandler(error, req, res, next) {
    const status = error.status || 500;

    if (status === 500) {
        await writeErrorLog(req, error);
        return res.status(status).json({
            message: "Internal Server Error",
            error: error.message,
        });
    }

    return res.status(status).json({ message: error.message });
}
