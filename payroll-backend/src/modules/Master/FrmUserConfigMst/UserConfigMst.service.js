const repo = require("./UserConfigMst.repo");
const { AppError } = require("../../../libs/errors");

async function getUserListService({ ulbid }) {
    if (!ulbid) throw new AppError("ulbid is required", 400);

    const data = await repo.getUserListRepo({ ulbid });
    return {
        success: true,
        count: data.length,
        data,
    };
}

async function getBillListService({ ulbid, userId }) {
    if (!ulbid) throw new AppError("ulbid is required", 400);

    const allBills = await repo.getAllBillsRepo({ ulbid });

    let savedBillSet = new Set();
    if (userId != null && String(userId).trim() !== "" && String(userId) !== "0") {
        const savedRows = await repo.getSavedBillsRepo({ ulbid, userId });
        savedBillSet = new Set(
            savedRows.map((r) => String(r.NUM_USERBILL_BILLNO || "").trim())
        );
    }

    const data = allBills.map((row) => {
        const billCode = String(row.VAR_DEPTSLIP_CODE || "").trim();
        return {
            var_deptslip_code: billCode,
            checked: savedBillSet.has(billCode),
        };
    });

    return {
        success: true,
        count: data.length,
        data,
    };
}

async function saveUserBillConfigService({ loginUserId, ulbid, userId, selectedBills, bills }) {
    if (!ulbid) throw new AppError("ulbid is required", 400);
    if (!userId || String(userId).trim() === "" || String(userId) === "0") {
        throw new AppError("Please select user!", 400);
    }

    let billList = Array.isArray(selectedBills) ? selectedBills : [];
    if (billList.length === 0 && Array.isArray(bills)) {
        billList = bills
            .filter((b) => Boolean(b.checked))
            .map((b) => b.var_deptslip_code ?? b.VAR_DEPTSLIP_CODE ?? "");
    }

    const cleanedBills = billList
        .map((x) => String(x || "").trim())
        .filter((x) => x !== "");

    if (cleanedBills.length === 0) {
        throw new AppError("Select at least one bill!", 400);
    }

    const billStr = cleanedBills.join("#");

    const procResult = await repo.saveUserBillConfigRepo({
        loginUserId: loginUserId || userId,
        ulbid,
        targetUserId: userId,
        billStr,
        mode: 1,
    });

    if (procResult.errorCode !== 9999) {
        throw new AppError(procResult.errorMsg || "Failed to save user configuration", 400);
    }

    return {
        success: true,
        message: "Saved Successfully",
        errorCode: procResult.errorCode,
    };
}

module.exports = {
    getUserListService,
    getBillListService,
    saveUserBillConfigService,
};
