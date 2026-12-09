import { useCallback, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import axios from "axios";
import Swal from "sweetalert2";

import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ShadCNTable from "@/components/ui/table";

const BASE_URL = import.meta.env.VITE_BASE_URL;

const TABLE_HEADERS = ["Select", "Sr. No.", "Bill No"];

const KEY_MAPPING = {
  Select: "checked",
  "Sr. No.": "srNo",
  "Bill No": "var_deptslip_code",
};

const COLUMN_STYLES = {
  Select: { width: "12%", minWidth: "70px" },
  "Sr. No.": { width: "16%", minWidth: "80px" },
  "Bill No": { width: "72%", minWidth: "180px" },
};

const FrmUserConfig = () => {
  const { user, token: authToken } = useAuth();
  const token = authToken || user?.token;
  const ulbId = user?.ulbId;

  const [userList, setUserList] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [billRows, setBillRows] = useState([]);
  const [isSaving, setIsSaving] = useState(false);

  const fetchUserBills = useCallback(
    async (targetUserId = "") => {
      if (!token || !ulbId) {
        setBillRows([]);
        return;
      }

      Swal.fire({
        title: "Loading...",
        allowOutsideClick: false,
        showConfirmButton: false,
        didOpen: () => Swal.showLoading(),
      });

      try {
        const res = await axios.post(
          `${BASE_URL}/api/FrmUserConfigMst/bill-list`,
          {
            ulbid: Number(ulbId),
            userId: targetUserId,
          },
          { headers: { Authorization: `Bearer ${token}` } },
        );

        const raw = res.data?.data?.data ?? res.data?.data ?? [];
        const normalized = (Array.isArray(raw) ? raw : []).map((row) => {
          const billCode = String(
            row.VAR_DEPTSLIP_CODE ??
              row.var_deptslip_code ??
              row.BILLNO ??
              row.billNo ??
              "",
          ).trim();
          const isChecked = Boolean(
            row.CHECKED ??
              row.checked ??
              (row.ISCONFIGURED === "Y" || row.STATUS === "Y"),
          );

          return {
            var_deptslip_code: billCode,
            checked: isChecked,
          };
        });

        setBillRows(normalized);
      } catch (error) {
        console.error("Failed to fetch bill list:", error);
        setBillRows([]);
        Swal.fire({
          text:
            error?.response?.data?.message ||
            error?.response?.data?.error ||
            "No Bill Numbers Found!",
          confirmButtonColor: "#1e3a8a",
        });
      } finally {
        Swal.close();
      }
    },
    [token, ulbId],
  );

  useEffect(() => {
    if (!token || !ulbId) return;

    let isMounted = true;
    const loadInitial = async () => {
      try {
        const [usersRes, billsRes] = await Promise.allSettled([
          axios.post(
            `${BASE_URL}/api/FrmUserConfigMst/user-list`,
            { ulbid: Number(ulbId) },
            { headers: { Authorization: `Bearer ${token}` } },
          ),
          axios.post(
            `${BASE_URL}/api/FrmUserConfigMst/bill-list`,
            { ulbid: Number(ulbId), userId: "" },
            { headers: { Authorization: `Bearer ${token}` } },
          ),
        ]);

        if (!isMounted) return;

        if (usersRes.status === "fulfilled") {
          const raw = usersRes.value?.data?.data?.data ?? usersRes.value?.data?.data ?? [];
          const normalizedUsers = (Array.isArray(raw) ? raw : [])
            .map((item) => ({
              value: String(
                item.NUM_USER_USERID ??
                  item.USERID ??
                  item.userId ??
                  item.userid ??
                  "",
              ).trim(),
              label:
                item.VAR_USER_USERNAME ??
                item.USERNAME ??
                item.userName ??
                item.username ??
                String(item.NUM_USER_USERID ?? item.USERID ?? ""),
            }))
            .filter((u) => u.value !== "");
          setUserList(normalizedUsers);
        }

        if (billsRes.status === "fulfilled") {
          const rawBills =
            billsRes.value?.data?.data?.data ?? billsRes.value?.data?.data ?? [];
          const normalizedBills = (Array.isArray(rawBills) ? rawBills : []).map(
            (row) => ({
              var_deptslip_code: String(
                row.VAR_DEPTSLIP_CODE ?? row.var_deptslip_code ?? "",
              ).trim(),
              checked: Boolean(row.CHECKED ?? row.checked),
            }),
          );
          setBillRows(normalizedBills);
        }
      } catch (error) {
        console.error("Failed to initialize User Config:", error);
      }
    };

    loadInitial();
    return () => {
      isMounted = false;
    };
  }, [token, ulbId]);

  const displayBillRows = useMemo(
    () =>
      billRows.map((row, idx) => ({
        ...row,
        srNo: idx + 1,
      })),
    [billRows],
  );

  const handleUserChange = async (value) => {
    setSelectedUser(value);
    await fetchUserBills(value);
  };

  const handleRowCheckChange = (targetRow, checked) => {
    setBillRows((prev) =>
      prev.map((row) =>
        row.var_deptslip_code === targetRow.var_deptslip_code
          ? { ...row, checked: Boolean(checked) }
          : row,
      ),
    );
  };

  const handleSelectAllChange = (checked) => {
    const nextVal = Boolean(checked);
    setBillRows((prev) => prev.map((row) => ({ ...row, checked: nextVal })));
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!selectedUser || selectedUser === "0") {
      Swal.fire({
        text: "Please select user!",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    const selectedBills = billRows
      .filter((row) => row.checked)
      .map((row) => row.var_deptslip_code);

    if (selectedBills.length === 0) {
      Swal.fire({
        text: "Select at least one bill!",
        confirmButtonColor: "#1e3a8a",
      });
      return;
    }

    setIsSaving(true);
    Swal.fire({
      title: "Saving...",
      allowOutsideClick: false,
      showConfirmButton: false,
      didOpen: () => Swal.showLoading(),
    });

    try {
      const res = await axios.post(
        `${BASE_URL}/api/FrmUserConfigMst/save`,
        {
          ulbid: Number(ulbId),
          userId: selectedUser,
          selectedBills,
          bills: billRows,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      Swal.close();

      await Swal.fire({
        text: res?.data?.message || "Saved Successfully",
        confirmButtonColor: "#1e3a8a",
      });

      await fetchUserBills(selectedUser);
    } catch (error) {
      Swal.close();
      Swal.fire({
        text:
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          "Failed to save user configuration.",
        confirmButtonColor: "#1e3a8a",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = async () => {
    setSelectedUser("");
    await fetchUserBills("");
  };

  return (
    <form onSubmit={handleSave}>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-4 md:p-6 min-h-screen"
      >
        <div className="max-w-5xl mx-auto">
          <Card className="border shadow-sm">
            <CardHeader className="px-6 pb-4 border-b border-[#d7d7d7]">
              <CardTitle className="text-xl font-bold">
                User Configuration
              </CardTitle>
            </CardHeader>

            <CardContent className="p-4 sm:p-6 space-y-5">
              {/* User Dropdown */}
              <div className="bg-slate-50/70 p-4 rounded-lg border border-slate-200">
                <div className="max-w-md flex items-center gap-3">
                  <Label
                    required
                    text="User :"
                    className="w-auto sm:w-auto shrink-0 text-[13px] font-semibold text-gray-700 whitespace-nowrap"
                  />
                  <div className="flex-1 min-w-0">
                    <Select value={selectedUser} onValueChange={handleUserChange}>
                      <SelectTrigger className="w-full h-9 bg-white overflow-hidden">
                        <SelectValue placeholder="-- Select User --" />
                      </SelectTrigger>
                      <SelectContent
                        showDefaultOption={false}
                        className="max-h-72 overflow-y-auto"
                      >
                        {userList.map((u) => (
                          <SelectItem key={u.value} value={u.value}>
                            {u.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Bill No Table */}
              <div className="border border-indigo-200 rounded-lg overflow-hidden shadow-xs">
                <ShadCNTable
                  key={selectedUser || "empty"}
                  headers={TABLE_HEADERS}
                  data={displayBillRows}
                  keyMapping={KEY_MAPPING}
                  columnStyles={COLUMN_STYLES}
                  pagination={true}
                  rowsPerPage={20}
                  onSelectAllChange={handleSelectAllChange}
                  onRowCheckChange={handleRowCheckChange}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 border-t border-slate-200">
                <Button
                  type="submit"
                  disabled={billRows.length === 0 || isSaving}
                  className="px-10"
                >
                  {isSaving ? "Saving..." : "Save"}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  className="px-10"
                  onClick={handleCancel}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </motion.div>
    </form>
  );
};

export default FrmUserConfig;
