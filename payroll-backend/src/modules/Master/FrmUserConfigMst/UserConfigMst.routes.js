const express = require("express");
const router = express.Router();
const auth = require("../../../middlewares/auth.middleware");
const controller = require("./UserConfigMst.Controller");

router.post("/user-list", auth(), controller.getUserList);
router.post("/bill-list", auth(), controller.getBillList);
router.post("/save",      auth(), controller.saveUserConfig);

module.exports = router;
