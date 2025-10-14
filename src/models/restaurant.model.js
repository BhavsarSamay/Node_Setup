import mongoose from "mongoose";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";
import mongoosePaginate from "mongoose-paginate-v2";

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

export default mongoose.model("restaurant", RestaurantSchema);
