import mongoose from "mongoose";
import aggregatePaginate from "mongoose-aggregate-paginate-v2";
import mongoosePaginate from "mongoose-paginate-v2";

const cmsSchema = new mongoose.Schema(
    {
        page_title: {
            type: String,
            required: true,
        },
        slug: {
            type: String,
            required: true,
        },
        content: {
            type: String,
            required: true,
        },
        status: {
            type: Number,
            enum: [1, 2],
            default: 1, // 1 Active 2 Inactive
        },
        type: {
            type: Number,
            enum: [1, 2], //1-> CMS, 2-> Template
            required: true,
        },
        code: {
            type: String,
            required: true,
        },
        banner_image: {
            type: String,
            default: "",
        },
        sub_title: {
            type: String,
            default: "",
        },
    },
    { timestamps: true }
);

cmsSchema.plugin(aggregatePaginate);
cmsSchema.plugin(mongoosePaginate);

export default mongoose.model("cms", cmsSchema);

