const helper = require("../constants/errorLog");

function notFoundHandler(req, res, next) {
    console.log("reached 404 handler")
    const error = new Error("Not Found");
    error.status = 404;
    next(error);
}

async function globalErrorHandler(error, req, res, next) {
    console.log("Reached error handler");
    const status = error.status || 500;

    if (status === 500) {
        await helper.writeErrorLog(req, error);
        return res.status(status).json({ message: "Internal Server Error" });
    }

    return res.status(status).json({ message: error.message });
}

module.exports = { notFoundHandler, globalErrorHandler };