const repo = require("./FrmPayslip.repo");

// ===============================
// Get Employee Details
// ===============================
const getEmployeeDetails = async (data) => {
  return await repo.getEmployeeDetails(data);
};

const getBillNoListService = async ({ ulbId, deptId, subDeptId, zoneId, userId }) => {
  const result = await repo.getBillNoListRepo({ ulbId, deptId, subDeptId, zoneId, userId });
  const rows = result?.rows || [];
  return {
    success: true,
    count: rows.length,
    data: rows,
  };
};


//=====================================
// Pay Slip Report
//=====================================

const getPaySlipService = async (payload) => {

  const result = await repo.getPaySlip(payload);

  return {
    success: true,
    data: result,
  };

};


module.exports = {
  getEmployeeDetails,
  getBillNoListService,
  getPaySlipService
};