const asyncHandler = require("../../../libs/asyncHandler");
const { ok } = require("../../../libs/response");
const service = require("./UserConfigMst.service");

exports.getUserList = asyncHandler(async (req, res) => {
    const { ulbid, ulbId } = req.body;
    const resolvedUlbId = ulbid ?? ulbId ?? req.user?.ulbId ?? req.user?.orgId;
    const data = await service.getUserListService({ ulbid: resolvedUlbId });
    return ok(res, data, "User list fetched successfully");
});

exports.getBillList = asyncHandler(async (req, res) => {
    const { ulbid, ulbId, userId, targetUserId } = req.body;
    const resolvedUlbId = ulbid ?? ulbId ?? req.user?.ulbId ?? req.user?.orgId;
    const data = await service.getBillListService({
        ulbid: resolvedUlbId,
        userId: targetUserId ?? userId,
    });
    return ok(res, data, "Bill list fetched successfully");
});

exports.saveUserConfig = asyncHandler(async (req, res) => {
    const { ulbid, ulbId, userId, targetUserId, selectedBills, bills } = req.body;
    const resolvedUlbId = ulbid ?? ulbId ?? req.user?.ulbId ?? req.user?.orgId;
    const loginUserId = req.user?.sub || req.user?.userId || req.user?.name || "";

    const data = await service.saveUserBillConfigService({
        loginUserId,
        ulbid: resolvedUlbId,
        userId: targetUserId ?? userId,
        selectedBills,
        bills,
    });

    return ok(res, data, data.message);
});
