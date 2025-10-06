
const db = {
    Admin: require("./admin.model"),
    Restuarant: require("./restaurant.model"),
    TFA_Model: require("./twoFactorAuthentication.model"),
    CMS_Model: require("./cms.model"),
};

module.exports = { db };
