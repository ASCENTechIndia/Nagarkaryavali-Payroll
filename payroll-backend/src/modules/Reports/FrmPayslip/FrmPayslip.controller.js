const asyncHandler = require("../../../libs/asyncHandler");
const { ok, fail } = require("../../../libs/response");
const service = require("./FrmPayslip.service");
const path = require("path");

const { PaySlipPDFHelper } = require("../../../utils/pdfHelper/FrmPaySlip.js");

const { getCorporationService } = require("../../MenuAccess/MenuAccess.service");

// ===============================
// Get Employee Details
// ===============================
const getEmployeeDetails = asyncHandler(async (req, res) => {
  const result = await service.getEmployeeDetails(req.body);

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: "Invalid Id, No Employee Record found.",
    });
  }

  return res.status(200).json({
    success: true,
    message: "Employee fetched successfully.",
    data: result.rows,
  });
});

// ===============================
// Get Bill No List
// ===============================
const getBillNoList = asyncHandler(async (req, res) => {
  const ulbId = req.body?.ulbId ?? req.body?.ulbid;
  if (!ulbId) {
    return fail(res, "ulbId is required", 400);
  }

  const userId =
    req.user?.userId ??
    req.user?.userid ??
    req.body?.userId ??
    req.body?.userid ??
    "";

  const data = await service.getBillNoListService({
    ulbId,
    deptId: req.body?.deptId ?? req.body?.departmentId,
    subDeptId: req.body?.subDeptId ?? req.body?.subdeptId ?? req.body?.subDept,
    zoneId: req.body?.zoneId,
    userId,
  });

  return ok(res, data, "Bill list fetched successfully.");
});

//======================================================
// Generate Pay Slip PDF
//======================================================

const generatePaySlipPDF = asyncHandler(async (req, res) => {
  const filters = req.body;

  //----------------------------------------------------
  // Get Report Data
  //----------------------------------------------------

  const result = await service.getPaySlipService(filters);

  //----------------------------------------------------
  // No Record
  //----------------------------------------------------

  if (!result.data || (result.data.reportType === "NORMAL" && result.data.employees.length === 0)) {
    return res.status(404).json({
      success: false,

      message: "No Record Found.",
    });
  }

  //----------------------------------------------------
  // AMC
  //----------------------------------------------------

  if (result.data.reportType === "AMC") {
    return res.status(501).json({
      success: false,

      message: "AMC PDF is not implemented yet.",
    });
  }

  //----------------------------------------------------
  // Corporation Details
  //----------------------------------------------------

  const ulbInfo = await getCorporationService({
    ulbId: filters.ulbId,
  });

  //----------------------------------------------------
  // Generate PDF
  //----------------------------------------------------

  const pdf = await PaySlipPDFHelper({
    employees: result.data.employees,
    leaveDetails: result.data.leaveDetails,
    ulbInfo,
    filters,
    month: req.body.month,
    year: req.body.year,
  });


  //----------------------------------------------------
  // URL
  //----------------------------------------------------

  const baseUrl = `${req.protocol}://${req.get("host")}`;

  const pdfUrl = `${baseUrl}/pdf/${path.basename(pdf.filePath)}`;

  //----------------------------------------------------
  // Response
  //----------------------------------------------------

  return res.json({
    success: true,

    message: "Pay Slip PDF Generated Successfully.",

    fileName: pdf.fileName,

    pdfUrl,
  });
});

module.exports = {
  getEmployeeDetails,
  getBillNoList,
  generatePaySlipPDF,
};
