import responseModel from "../responses/index.js";

const joiValidate = (schema, source = "body") => {
    return (req, res, next) => {
        const data =
            source === "params"
                ? req.params
                : source === "query"
                    ? req.query
                    : req.body;

        const { error } = schema.validate(data || {});

        if (!error) {
            return next();
        }

        const message = error.details.map((detail) => detail.message).join(", ");
        res.status(422).json(responseModel.validationError(0, message));
    };
};

export default joiValidate;
