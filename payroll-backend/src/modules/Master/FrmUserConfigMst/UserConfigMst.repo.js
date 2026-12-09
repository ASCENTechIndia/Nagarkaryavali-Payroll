const oracledb = require("oracledb");
const { executeQuery } = require("../../../db/queryExecutor");
const { withTx } = require("../../../db/tx");

async function getUserListRepo({ ulbid }) {
    const sql = `
        SELECT
            VAR_USER_USERNAME || ' - ' || NUM_USER_USERID AS VAR_USER_USERNAME,
            NUM_USER_USERID
        FROM admins.aoma_user_def
        WHERE num_user_ulbid = :ulbid
        ORDER BY VAR_USER_USERNAME
    `;
    const result = await executeQuery(sql, { ulbid: Number(ulbid) });
    if (!result.success) throw new Error(result.error);
    return result.rows;
}

async function getAllBillsRepo({ ulbid }) {
    const sql = `
        SELECT DISTINCT var_deptslip_code
        FROM aopr_deptslip_mas
        WHERE num_deptslip_ulbid = :ulbid
          AND TRIM(var_deptslip_code) IS NOT NULL
        ORDER BY var_deptslip_code
    `;
    const result = await executeQuery(sql, { ulbid: Number(ulbid) });
    if (!result.success) throw new Error(result.error);
    return result.rows;
}

async function getSavedBillsRepo({ ulbid, userId }) {
    const binds = { ulbid: Number(ulbid) };
    let sql = `
        SELECT NUM_USERBILL_BILLNO
        FROM Aopr_Userbill_Config
        WHERE NUM_USERBILL_ULBID = :ulbid
    `;

    if (userId != null && String(userId).trim() !== "" && String(userId) !== "-1") {
        sql += ` AND NUM_USERBILL_USERID = :userId`;
        binds.userId = String(userId).trim();
    }

    const result = await executeQuery(sql, binds);
    if (!result.success) throw new Error(result.error);
    return result.rows;
}

async function saveUserBillConfigRepo({ loginUserId, ulbid, targetUserId, billStr, mode = 1 }) {
    const outBinds = await withTx(async (conn) => {
        const res = await conn.execute(
            `BEGIN
                AOPR_USERBILLCONFIG_INS(
                    :in_UserId,
                    :in_UlbId,
                    :in_UserConfigId,
                    :in_BillStr,
                    :in_Mode,
                    :Out_ErrorCode,
                    :Out_ErrorMsg
                );
             END;`,
            {
                in_UserId: String(loginUserId || ""),
                in_UlbId: Number(ulbid),
                in_UserConfigId: String(targetUserId),
                in_BillStr: String(billStr),
                in_Mode: Number(mode),
                Out_ErrorCode: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER },
                Out_ErrorMsg: { dir: oracledb.BIND_OUT, type: oracledb.STRING, maxSize: 4000 },
            }
        );
        return res.outBinds;
    });

    return {
        errorCode: Number(outBinds.Out_ErrorCode),
        errorMsg: outBinds.Out_ErrorMsg || "",
    };
}

module.exports = {
    getUserListRepo,
    getAllBillsRepo,
    getSavedBillsRepo,
    saveUserBillConfigRepo,
};
