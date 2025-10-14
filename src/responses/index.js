const node_env = process.env.RUN_MODE;

class Reply {
    constructor(status, responseCode, success, message, data = null, err = null) {
        this.status = status;
        this.responseCode = responseCode;
        this.success = success;
        this.message = message;
        this.data = data;
        this.err = err;
    }
    send(res) {
        return res.status(this.status).json(this);
    }
}

const response = {
    successResponse: (code, message, data) => {
        return new Reply(200, code, true, message, data);
    },
    createdResponse: (code, message, data) => {
        return new Reply(201, code, true, message, data);
    },
    successRedirect: (code, message, data) => {
        return new Reply(202, code, true, message, data);
    },
    temporaryRedirect: (code, message, data) => {
        return new Reply(307, code, true, message, data);
    },
    badRequest: (message = "Bad Request") => {
        const msg = node_env !== "PROD" ? message : "Bad Request";
        return new Reply(400, 0, false, msg);
    },
    notFound: (code, message, data) => {
        return new Reply(404, code, false, message, data);
    },
    validationError: (code, message, data, err) => {
        return new Reply(422, code, false, message, data, err);
    },
    serverError: (code, message, data, err) => {
        return new Reply(500, code, false, message, data, err);
    },
    failConflict: (code, message, data, err) => {
        return new Reply(409, code, false, message, data, err);
    },
    forbidden: (code, message, data, err) => {
        return new Reply(403, code, false, message, data, err);
    },
    validationResponse: (code, message, data, err) => {
        return new Reply(406, code, false, message, data, err);
    },
    requestTimeOut: (code, message, data, err) => {
        return new Reply(408, code, false, message, data, err);
    },
    failAuthorization: (code, message, data, err) => {
        return new Reply(401, code, false, message, data, err);
    },
    deviceError: (code, message, data, err) => {
        return new Reply(419, code, false, message, data, err);
    },
};

export default response;