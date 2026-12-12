import { z } from "zod";

const panCardRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;

const aadharRegex = /^\d{12}$/;

const mobileRegex = /^\d{10}$/;

const nameSchema = z.string().min(1, "Name is required").max(100, "Name cannot exceed 100 characters");

const dateSchema = z.date().refine(date => date instanceof Date && !isNaN(date), "Valid date is required");

export const personalInformationValidationSchema = (isMarathi = false) => z.object({
  empNameM: nameSchema,
  empNameE: nameSchema,
  dob: dateSchema.refine(date => {
    const age = new Date().getFullYear() - date.getFullYear();
    return age >= 18;
  }, isMarathi ? "कर्मचाऱ्याचे वय 18 पेक्षा कमी असू शकत नाही" : "Employee age cannot be less than 18"),
  gender: z.string().min(1, "Gender is required"),
  emailId: z.string().email(isMarathi ? "वैध ईमेल आयडी प्रविष्ट करा" : "Enter valid email id").optional().or(z.literal("")),
  // mobileNo: z.string().regex(mobileRegex, isMarathi ? "10 अंकांचा वैध मोबाईल क्रमांक प्रविष्ट करा" : "Enter valid 10 digit mobile number"),
  panNo: z.string().regex(panCardRegex, isMarathi ? "अवैध पॅन कार्ड क्रमांक" : "Invalid PAN Card Number").optional().or(z.literal("")),
  aadharNo: z.string().regex(aadharRegex, isMarathi ? "12 अंकांचा वैध आधार क्रमांक प्रविष्ट करा" : "Enter valid 12 digit Aadhar number").optional().or(z.literal("")),
  presentAddress: z.string().min(1, isMarathi ? "सध्याचा पत्ता आवश्यक आहे" : "Current address is required"),
  permanentAddress: z.string().min(1, isMarathi ? "कायमचा पत्ता आवश्यक आहे" : "Permanent address is required"),
  musterSheet: z.string().optional(),
  education: z.string().optional(),
  sevaNivruti: z.string().optional(),
  sevaNivrutiDate: z.date().nullable().optional(),
  oldEmpNo: z.string().optional(),
  voterId: z.string().optional(),
  partNo: z.string().optional(),
  jobChart: z.string().optional(),
  jobTableNo: z.string().optional(),
  assemConNoName: z.string().optional(),
  societyMember: z.string().optional(),
  societyAmt: z.string().optional(),
  handicapped: z.string().optional(),
  disabilityDesc: z.string().optional(),
  disabilityPerc: z.string().optional(),
  altMobNo: z.string().regex(mobileRegex, isMarathi ? "10 अंकांचा वैध पर्यायी मोबाईल क्रमांक प्रविष्ट करा" : "Enter valid 10 digit alternate mobile number").optional().or(z.literal("")),
});

export const officeDetailsValidationSchema = (isMarathi = false, ulbId = null) => {
  const baseSchema = {
    dateInService: dateSchema.refine(date => date <= new Date(), isMarathi ? "सेवेत रुजू तारीख भविष्यातील असू शकत नाही" : "Date in service cannot be future date"),
    confirmationDate: z.date().nullable().optional(),
    transferDate: z.date().nullable().optional(),
    retiredDate: z.date().nullable().optional(),
    department: z.string().min(1, isMarathi ? "विभाग निवडा" : "Select department"),
    designation: z.string().min(1, isMarathi ? "पदनाम निवडा" : "Select designation"),
    grade: z.string().min(1, isMarathi ? "श्रेणी निवडा" : "Select grade"),
    payScale: z.string().min(1, isMarathi ? "वेतन श्रेणी निवडा" : "Select pay scale"),
    basicSalary: z.string().min(1, isMarathi ? "मूळ वेतन आवश्यक आहे" : "Basic salary is required"),
    gradePay: z.string().min(1, isMarathi ? "ग्रेड वेतन आवश्यक आहे" : "Grade pay is required"),
    category: z.string().min(1, isMarathi ? "कर्मचारी प्रकार निवडा" : "Select category"),
    billNo: z.string().trim().min(1, isMarathi ? "बिल क्र. आवश्यक आहे" : "Bill No. is required"),
  };

  if (ulbId === "751" || ulbId === "870") {
    return z.object({
      ...baseSchema,
      empStatus: z.string().min(1, isMarathi ? "कर्मचारी स्थिती निवडा" : "Select employee status"),
      zone: z.string().optional(),
      bank: z.string().optional(),
      branch: z.string().optional(),
      accountNo: z.string().optional(),
      pfNo: z.string().optional(),
      pranNo: z.string().optional(),
      pfPercent: z.string().optional(),
      pfAmount: z.string().optional(),
      additionalPfPercent: z.string().optional(),
      additionalPfAmount: z.string().optional(),
      festivalAdvance: z.string().optional(),
      deductionType: z.string().optional(),
      vehicleAcquisition: z.string().optional(),
      homeAcquisition: z.string().optional(),
      maritalStatus: z.string().optional(),
      religion: z.string().optional(),
      caste: z.string().optional(),
      subCaste: z.string().optional(),
      casteCat: z.string().optional(),
      ifscCode: z.string().optional(),
    });
  }

  return z.object({
    ...baseSchema,
    empStatus: z.string().optional(),
    zone: z.string().optional(),
    bank: z.string().optional(),
    branch: z.string().optional(),
    accountNo: z.string().optional(),
    pfNo: z.string().optional(),
    pranNo: z.string().optional(),
    pfPercent: z.string().optional(),
    pfAmount: z.string().optional(),
    additionalPfPercent: z.string().optional(),
    additionalPfAmount: z.string().optional(),
    festivalAdvance: z.string().optional(),
    deductionType: z.string().optional(),
    vehicleAcquisition: z.string().optional(),
    homeAcquisition: z.string().optional(),
  });
};

export const validateDateComparison = (data) => {
  if (data.confirmationDate && data.dateInService) {
    if (data.confirmationDate < data.dateInService) {
      return {
        isValid: false,
        message: "Confirmation date must be greater than or equal to date in service"
      };
    }
  }
  if (data.retiredDate && data.dateInService) {
    if (data.retiredDate < data.dateInService) {
      return {
        isValid: false,
        message: "Retired date must be greater than date in service"
      };
    }
  }
  return { isValid: true };
};

export const FrmDepSalBillValidationSchema = z.object({
    month: z.number().min(1, "Month is required").refine((val) => val !== "-1", {
      message: "Please select a month",
    }),
    year: z.string().min(1, "Year is required").refine((val) => val !== "-1", {
      message: "Please select a year",
    }),
    // category: z.string().min(1, "Category is required").refine((val) => val !== "-1", {
    //   message: "Please select a category",
    // }),
    zone: z.string().min(1, "Zone is required").refine((val) => val !== "-1", {
      message: "Please select a zone",
    }),
    department: z.string().optional(),
    subDepartment: z.string().optional(),
    billNo: z.string().optional(),
    employeeCode: z.string().optional(),
    employeeName: z.string().optional(),
  })
  .refine(
    (data) => {
      const year = parseInt(data.year);
      const month = parseInt(data.month);
      if (isNaN(year) || isNaN(month)) return false;
      if (year < 1900 || year > 2100) return false;
      if (month < 1 || month > 12) return false;
      return true;
    },
    {
      message: "Invalid date selection",
      path: ["month"],
    }
  );

export const FrmEmpPayHeadListValidationSchema = z.object({
    category: z.string()
        .min(1, "Category is required")
        .refine((val) => val !== undefined && val !== null && val !== "", {
            message: "Please select a category",
        }),
    zone: z.string().optional(),
    department: z.string().optional(),
    employeeCode: z.string().optional(),
    payHead: z.string()
        .min(1, "PayHead is required")
        .refine((val) => val !== undefined && val !== null && val !== "", {
            message: "Please select a PayHead",
        }),
});

export const FrmAttendanceEntryValidationSchema = z.object({
    category: z.string()
        .min(1, "Please select a category")
        .refine((val) => val !== undefined && val !== null && val !== "", {
            message: "Please select a category",
        }),
    zone: z.string()
        .min(1, "Please select a zone")
        .refine((val) => val !== undefined && val !== null && val !== "", {
            message: "Please select a zone",
        }),
    department: z.string()
        .min(1, "Please select a department")
        .refine((val) => val !== undefined && val !== null && val !== "", {
            message: "Please select a department",
        }),
    year: z.string()
        .min(1, "Please select a year")
        .refine((val) => val !== "-1", {
            message: "Please select a year",
        }),
    month: z.string()
        .min(1, "Please select a month")
        .refine((val) => val !== "-1", {
            message: "Please select a month",
        }),
    employeeCode: z.string().optional(),
    subDepartment: z.string().optional(),
    billNo: z.string().optional(),
});

export const FrmOtherEarningEntryValidationSchema = z.object({
  department: z.string()
    .min(1, "Please select Department")
    .refine((val) => val !== undefined && val !== null && val !== "", {
      message: "Please select Department",
    }),
  designation: z.string()
    .min(1, "Please select Designation")
    .refine((val) => val !== undefined && val !== null && val !== "", {
      message: "Please select Designation",
    }),
  employeeId: z.string()
    .min(1, "Please select Employee")
    .refine((val) => val !== undefined && val !== null && val !== "", {
      message: "Please select Employee",
    }),
  earningHead: z.string()
    .min(1, "Please select Earning Head")
    .refine((val) => val !== undefined && val !== null && val !== "", {
      message: "Please select Earning Head",
    }),
  amount: z.string()
    .min(1, "Please enter Amount")
    .regex(/^\d+(\.\d{1,2})?$/, "Enter a valid amount"),
  date: z.date({
    required_error: "Please select Date",
    invalid_type_error: "Please select a valid Date",
  }),
  remark: z.string()
    .min(1, "Please enter Remark")
    .refine((val) => val !== undefined && val !== null && val.trim() !== "", {
      message: "Please enter Remark",
    }),
});

export const FrmDeptOrderValidationSchema = z.object({
  deptOrder: z.string()
    .min(1, "Please enter the department order")
    .regex(/^\d+$/, "Department order must be a valid number"),
  designations: z.array(z.object({
    DESIGNATIONID: z.number(),
    DESIGNATIONNAME: z.string(),
    DESIGORDER: z.union([z.string(), z.number(), z.null()]).transform((val) => {
      // Convert to string or empty string
      if (val === null || val === undefined) return "";
      return String(val);
    }),
    IsChecked: z.number()
  })).refine((data) => {
    const checkedItems = data.filter(d => d.IsChecked === 1);
    return checkedItems.length > 0;
  }, {
    message: "Please select at least one designation"
  }).refine((data) => {
    const checkedItems = data.filter(d => d.IsChecked === 1);
    const emptyOrders = checkedItems.filter(d => !d.DESIGORDER || d.DESIGORDER === "");
    return emptyOrders.length === 0;
  }, {
    message: "Please enter order number for all selected designations"
  }).refine((data) => {
    const checkedItems = data.filter(d => d.IsChecked === 1);
    const orders = checkedItems.map(d => parseInt(String(d.DESIGORDER)));
    const uniqueOrders = new Set(orders);
    return orders.length === uniqueOrders.size;
  }, {
    message: "Each designation must have a unique order number"
  })
});

export const FrmEmployeeRetireValidationSchema = z.object({
  department: z.string()
    .min(1, "Please select Department")
    .refine((val) => val !== "" && val !== "0", {
      message: "Please select Department",
    }),
  subDepartment: z.string().optional(),
  employeeId: z.string()
    .min(1, "Please select Employee")
    .refine((val) => val !== "" && val !== "0", {
      message: "Please select Employee",
    }),
  retirementReason: z.string()
    .min(1, "Please select Retirement Reason")
    .refine((val) => val !== "" && val !== "0", {
      message: "Please select Retirement Reason",
    }),
  otherReason: z.string().optional(),
  retireDate: z.date()
    .nullable()
    .refine((val) => val !== null && val !== undefined, {
      message: "Please select Retirement Date",
    }),
  remark: z.string().optional(),
}).superRefine((data, ctx) => {
  if (data.retirementReason === "4" && (!data.otherReason || data.otherReason.trim() === "")) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Please specify Other Reason",
      path: ["otherReason"],
    });
  }
});

export const FrmLeaveApprovalValidationSchema = z.object({
    empName: z.string().optional(),
    empCode: z.string().optional(),
    department: z.string().optional(),
    designation: z.string().optional(),
    
    leaveType: z.string().min(1, "Leave Type is required"),
    fromDate: z.date({
        required_error: "From Date is required",
        invalid_type_error: "Invalid date format"
    }),
    toDate: z.date({
        required_error: "To Date is required",
        invalid_type_error: "Invalid date format"
    }),
    totalDays: z.string().min(1, "Total Days is required"),
    halfDay: z.boolean().default(false),
    reason: z.string().min(1, "Reason is required"),
    contact: z.string().min(1, "Contact is required"),
    
    leaveStatus: z.string({
        required_error: "Please select leave status"
    }).min(1, "Please select leave status")
    .refine((val) => ['A', 'R'].includes(val), {
        message: "Invalid leave status"
    }),
    
    remark: z.string({
        required_error: "Please enter remark"
    }).min(1, "Please enter remark")
});

export const FrmLeaveApprovalSaveValidationSchema = z.object({
    leaveappid: z.number({
        required_error: "Leave Application ID is required"
    }),
    empid: z.number({
        required_error: "Employee ID is required"
    }),
    leavetypeid: z.number({
        required_error: "Leave Type ID is required"
    }),
    balanceleave: z.number({
        required_error: "Balance Leave is required"
    }),
    frmdate: z.date({
        required_error: "From Date is required"
    }),
    todate: z.date({
        required_error: "To Date is required"
    }),
    halfday: z.string().min(1, "Half Day is required"),
    reason: z.string().min(1, "Reason is required"),
    contact: z.string().min(1, "Contact is required"),
    leavestatus: z.string().min(1, "Leave Status is required"),
    remark: z.string().min(1, "Remark is required"),
    ulbid: z.number({
        required_error: "ULB ID is required"
    }),
    userId: z.string({
        required_error: "User ID is required"
    })
});

export const FrmEmpLeaveListValidationSchema = z
  .object({
    department: z.string({
      required_error: "Department is required",
    }).min(1, "Department is required"),
    category: z.string({
      required_error: "Category is required",
    }).min(1, "Category is required"),
    empId: z.string().optional(),
    empName: z.string().optional(),
  })
  .refine(
    (data) => {
      return true;
    },
    {
      message: "Please fill all required fields",
      path: ["department"],
    }
  );

export const FrmPayHeadListValidationSchema = z.object({
    month: z.number()
        .min(1, "Month is required")
        .refine((val) => val !== "-1", {
            message: "Please select a month",
        }),
    year: z.string()
        .min(1, "Year is required")
        .refine((val) => val !== "-1", {
            message: "Please select a year",
        }),
    zone: z.string()
        .min(1, "Zone is required")
        .refine((val) => val !== "-1" && val !== "", {
            message: "Please select a zone",
        }),
    category: z.string()
        .min(1, "Category is required")
        .refine((val) => val !== "-1" && val !== "", {
            message: "Please select a category",
        }),
    payHead: z.string()
        .min(1, "PayHead is required")
        .refine((val) => val !== "-1" && val !== "", {
            message: "Please select a pay head",
        }),
    department: z.string().optional(),
})
.refine(
    (data) => {
        const year = parseInt(data.year);
        const month = parseInt(data.month);
        if (isNaN(year) || isNaN(month)) return false;
        if (year < 1900 || year > 2100) return false;
        if (month < 1 || month > 12) return false;
        return true;
    },
    {
        message: "Invalid date selection",
        path: ["month"],
    }
);


export const FrmBillDmcValidationSchema = z.object({
  month: z
    .string()
    .min(1, "Month is required")
    .refine((val) => val !== "-1", {
      message: "Please select a month",
    }),
  year: z
    .string()
    .min(1, "Year is required")
    .refine((val) => val !== "-1", {
      message: "Please select a year",
    }),
  department: z
    .string()
    .min(1, "Department is required")
    .refine((val) => val !== "-1", {
      message: "Please select a Department",
    }),
  gender: z.string().optional(),
})
  .refine(
    (data) => {
      const year = parseInt(data.year, 10);
      const month = parseInt(data.month, 10);
      if (isNaN(year) || isNaN(month)) return false;
      if (year < 1900 || year > 2100) return false;
      if (month < 1 || month > 12) return false;
      return true;
    },
    {
      message: "Invalid date selection",
      path: ["month"],
    }
  );
