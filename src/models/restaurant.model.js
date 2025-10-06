const mongoose = require("mongoose");
let aggregatePaginate = require("mongoose-aggregate-paginate-v2");
let mongoosePaginate = require("mongoose-paginate-v2");

const RestaurantSchema = mongoose.Schema(
    {
        title: { type: String, required: true },
        logo: { type: String, default: "" },
        address: { type: String, default: "" },
        email: { type: String, default: "" },
        mobile: { type: String, default: "" },
        vat_percent: { type: Number, default: 0 },
        service_tax_percent: { type: Number, default: 0 },
    },
    { timestamps: true }
);

RestaurantSchema.plugin(aggregatePaginate);
RestaurantSchema.plugin(mongoosePaginate);

module.exports = mongoose.model("restaurant", RestaurantSchema);
