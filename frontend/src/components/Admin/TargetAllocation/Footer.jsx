import { icons } from '@assets/index';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { LoadingHelper } from '@helpers/index';
import { Box, Typography } from '@material-ui/core';
import CommonDialog from '@newCommon/Dialog';
import useToggle from '@newCommon/useToggle';
import {
  confirmEmployeeAssignAction,
  createEmployeeAssignAction,
  deleteEmployeeAssignAction,
  updateEmployeeAssignAction,
  getEmployeeAssignDetailAction
} from '@services/actions/employeeAssignConfig';
import { checkBeforeConfirm, executeConfirmAction } from '@services/apis/employeeAssignConfigApi';
import { checkCreateRequestAssign, createRequestAssign } from '@services/actions/requestAssign';
import PopupConfirm1 from '@components/Admin/Review/RequestAssignList/PopupConfirm1';
import PopupConfirm2 from '@components/Admin/Review/RequestAssignList/PopupConfirm2';
import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router-dom';
import PopupOverview from './PopupOverview';

export default function Footer({ 
    tableRef, 
    queryParams = {}, 
    id, 
    history: historyProp,
    employeeAssignDetail = null,
    isEditMode = false,
    setIsEditMode,
    upgradeData = null,
}) {
    const dispatch = useDispatch();
    const history = useHistory() || historyProp;
    const userInfo = getUserInfoAruze();
    const isLoadingCreate = useSelector((state) => state?.employeeAssignConfig?.status?.isLoadingCreate);
    const isLoadingUpdate = useSelector((state) => state?.employeeAssignConfig?.status?.isLoadingUpdate);
    const isLoadingDelete = useSelector((state) => state?.employeeAssignConfig?.status?.isLoading);
    const isLoadingConfirm = useSelector((state) => state?.employeeAssignConfig?.status?.isLoadingConfirm);

    const [openDeleteModal, setOpenDeleteModal] = useToggle();
    const [openOverviewModal, setOpenOverviewModal] = useToggle();
    const [overviewData, setOverviewData] = React.useState(null);
    const [isLoadingAssign, setIsLoadingAssign] = React.useState(false);
    const [openConfirmModal1, setOpenConfirmModal1] = useToggle(false);
    const [openConfirmModal2, setOpenConfirmModal2] = useToggle(false);
    const [requestAssignId, setRequestAssignId] = React.useState(null);
    const [requestAssignParams, setRequestAssignParams] = React.useState({});
    const [existingRequestData, setExistingRequestData] = React.useState(null);
    const [openUpgradeVersionModal, setOpenUpgradeVersionModal] = React.useState(false);
    const [openDeleteVersionModal, setOpenDeleteVersionModal] = React.useState(false);
    const [newerKpiAssignId, setNewerKpiAssignId] = React.useState(null);
    const [deleteVersionMessage, setDeleteVersionMessage] = React.useState('');
    // Id bản ghi vừa tạo (create thành công nhưng confirm lỗi) — dùng để retry chỉ gọi confirm, không gọi lại create
    const [pendingConfirmId, setPendingConfirmId] = React.useState(null);

    const isViewMode = !!id && !isEditMode;
    
    // Kiểm tra trạng thái của bản ghi
    const recordState = employeeAssignDetail?.state || '';
    const isReadOnlyState = recordState === 'active' || recordState === 'cancel' || recordState === 'inactive';

    const normalizeId = (value) => {
        if (value != null && typeof value === 'object') {
            return value.id ?? null;
        }

        return value ?? null;
    };

    const extractEmployeeRoles = (rawItems = []) => {
        const employeeRoleMap = new Map();

        rawItems.forEach((item) => {
            const empId = normalizeId(item?.employee_id);
            if (!empId || employeeRoleMap.has(empId)) return;

            employeeRoleMap.set(empId, {
                employee_id: empId,
                is_employee_kpi: !!item?.is_employee_kpi,
                is_manager_kpi: !!item?.is_manager_kpi,
                job_standard: Number(item?.job_standard) || 0,
            });
        });

        return Array.from(employeeRoleMap.values());
    };

    const buildSubmissionItems = (rawItems = []) => {
        const groupedKpiItems = new Map();

        rawItems.forEach((item) => {
            const empId = normalizeId(item?.employee_id);
            const kpiId = normalizeId(item?.kpi_id);
            const objectiveMonthItemId = normalizeId(item?.objective_month_item_id);

            if (!empId || !kpiId || !objectiveMonthItemId) return;

            const groupKey = `${kpiId}_${objectiveMonthItemId}_${empId}`;
            const reportPeriodId = normalizeId(item?.report_period_id);
            const hasPeriods = reportPeriodId != null;
            const existingGroup = groupedKpiItems.get(groupKey);

            if (!hasPeriods) {
                if (Array.isArray(existingGroup?.period_ids) && existingGroup.period_ids.length > 0) {
                    return;
                }

                const {
                    job_standard,
                    is_manager_kpi,
                    is_employee_kpi,
                    report_period_id: _rpFlat,
                    item_id: flatRawItemId,
                    ...rest
                } = item;
                const flatItemId = normalizeId(flatRawItemId);
                groupedKpiItems.set(groupKey, {
                    ...rest,
                    kpi_id: kpiId,
                    objective_month_item_id: objectiveMonthItemId,
                    employee_id: empId,
                    assign_amount: Number(rest?.assign_amount) || 0,
                    is_kpi_assigned: !!rest?.is_kpi_assigned,
                    ...(flatItemId ? { item_id: flatItemId } : {}),
                });
                return;
            }

            const normalizedLineItemId = normalizeId(item?.item_id);

            const nextGroup = Array.isArray(existingGroup?.period_ids)
                ? existingGroup
                : {
                ...(normalizedLineItemId ? { item_id: normalizedLineItemId } : {}),
                kpi_id: kpiId,
                objective_month_item_id: objectiveMonthItemId,
                employee_id: empId,
                assign_amount: 0,
                is_kpi_assigned: false,
                period_ids: [],
            };

            if (!nextGroup.item_id && normalizedLineItemId) {
                nextGroup.item_id = normalizedLineItemId;
            }

            nextGroup.period_ids.push({
                ...(normalizedLineItemId ? { item_id: normalizedLineItemId } : {}),
                report_period_id: reportPeriodId,
                assign_amount: Number(item?.assign_amount) || 0,
                is_kpi_assigned: !!item?.is_kpi_assigned,
            });

            nextGroup.assign_amount = nextGroup.period_ids.reduce(
                (sum, period) => sum + (Number(period?.assign_amount) || 0),
                0
            );
            nextGroup.is_kpi_assigned = nextGroup.period_ids.some(
                (period) => !!period?.is_kpi_assigned
            );

            groupedKpiItems.set(groupKey, nextGroup);
        });

        return Array.from(groupedKpiItems.values());
    };

    const buildMergedItems = (rawItems = []) => {
        const employeeRoles = extractEmployeeRoles(rawItems);
        const kpiItems = buildSubmissionItems(rawItems);
        return [...kpiItems, ...employeeRoles];
    };

    const buildUpdateData = (items = []) => {
        const monthlyPeriodId = normalizeId(employeeAssignDetail?.monthly_period_id);
        const departmentId = normalizeId(employeeAssignDetail?.department_id);
        const kpiAssignId = normalizeId(employeeAssignDetail?.kpi_assign_id)
            || normalizeId(employeeAssignDetail?.kpi_assign_data?.id);
        const oldVersionId = normalizeId(employeeAssignDetail?.old_version_id);
        const normalizedItems = items.map((item) => {
            if (!Array.isArray(item?.period_ids)) {
                return item;
            }

            return {
                ...item,
                period_ids: item.period_ids.map((period) => {
                    const { report_period_id, ...restPeriod } = period;

                    return {
                        ...restPeriod,
                        id: normalizeId(report_period_id),
                    };
                }),
            };
        });

        const updateData = {
            code: employeeAssignDetail?.code || '',
            name: employeeAssignDetail?.name || '',
            version: employeeAssignDetail?.version || '',
            monthly_period_id: monthlyPeriodId ? Number(monthlyPeriodId) : null,
            kpi_assign_id: kpiAssignId ? Number(kpiAssignId) : null,
            department_id: departmentId ? Number(departmentId) : null,
            items: normalizedItems,
        };

        if (oldVersionId) {
            updateData.old_version_id = Number(oldVersionId);
        }

        return updateData;
    };

    const handleCancel = () => {
        setPendingConfirmId(null);
        if (history) {
            history.push(PATH_ROUTE.employeeAssignConfig);
        }
    };

    const handleEdit = () => {
        setIsEditMode(true);
    };

    const handleDelete = () => {
        if (!id) return;
        setOpenDeleteModal();
    };

    const handleOpenOverview = () => {
        if (tableRef?.current?.getOverviewData) {
            const data = tableRef.current.getOverviewData();
            setOverviewData(data);
            setOpenOverviewModal();
        }
    };

    const handleAssignWork = () => {
        if (!employeeAssignDetail) {
            toastFail('Không tìm thấy thông tin phân bổ chỉ tiêu');
            return;
        }

        const departmentId = employeeAssignDetail?.department_id?.id;
        const monthlyPeriodId = employeeAssignDetail?.monthly_period_id?.id;
        const departmentName = employeeAssignDetail?.department_id?.name;
        const departmentCode = employeeAssignDetail?.department_id?.code;
        const yearlyPeriodId = employeeAssignDetail?.yearly_period_id?.id;
        const yearlyPeriodYear = employeeAssignDetail?.yearly_period_id?.year;
        const monthlyPeriodDescription = employeeAssignDetail?.monthly_period_id?.description;
        const yearPeriodDescription = employeeAssignDetail?.yearly_period_id?.description;

        if (!departmentId || !monthlyPeriodId) {
            toastFail('Thiếu thông tin department_id hoặc monthly_period_id');
            return;
        }

        const params = {
            login: userInfo?.login,
            params: {
                department_id: departmentId,
                monthly_period_id: monthlyPeriodId,
            },
        };

        // Callback sau khi call API thành công
        const callback = (responseData) => {
            setIsLoadingAssign(false);
            
            const caseCheck = responseData.case;

            switch (caseCheck) {
                case 1:
                    // Đã có bản ghi nháp, hiển thị popup xác nhận
                    setRequestAssignId(responseData.record_id.id);
                    setRequestAssignParams({
                        monthly_period_id: monthlyPeriodId,
                        yearly_period_id: yearlyPeriodId,
                        department_id: departmentId,
                        department_name: departmentName,
                        department_code: departmentCode,
                        yearly_period_year: yearlyPeriodYear,
                        kpi_plan_id: responseData.kpi_plan_id,
                        kpi_employee_id: responseData.kpi_employee_id,
                    });
                    setOpenConfirmModal1(true);
                    break;
                    
                case 2:
                    // Đã có bản ghi active, hiển thị popup xác nhận tạo version mới
                    setExistingRequestData(responseData.current_version_data || null);
                    setRequestAssignParams({
                        monthly_period_id: monthlyPeriodId,
                        yearly_period_id: yearlyPeriodId,
                        department_id: departmentId,
                        department_name: departmentName,
                        department_code: departmentCode,
                        yearly_period_year: yearlyPeriodYear,
                        monthly_period_description: monthlyPeriodDescription,
                        kpi_plan_id: responseData.kpi_plan_id,
                        kpi_employee_id: responseData.kpi_employee_id,
                        yearly_period_description: yearPeriodDescription,
                    });
                    setOpenConfirmModal2(true);
                    break;
                    
                case 3:
                    // Chưa có bản ghi, tạo mới
                    handleCreateRequestAssign(
                        {
                            monthly_period_id: monthlyPeriodId,
                            yearly_period_id: yearlyPeriodId,
                            department_id: departmentId,
                            department_name: departmentName,
                            department_code: departmentCode,
                            yearly_period_year: yearlyPeriodYear,
                            monthly_period_description: monthlyPeriodDescription,
                            kpi_plan_id: responseData.kpi_plan_id,
                            kpi_employee_id: responseData.kpi_employee_id,
                            yearly_period_description: yearPeriodDescription,
                        },
                        false,
                        null
                    );
                    break;
                    
                default:
                    toastFail('Có lỗi xảy ra');
                    break;
            }
        };

        setIsLoadingAssign(true);
        // Dispatch action để gọi API
        dispatch(checkCreateRequestAssign({ params, callback }));
    };

    const handleCreateRequestAssign = (paramData, isUpgrade = false, versionData = null) => {
        const lastTwoDigits = String(paramData.monthly_period_id).slice(-2).padStart(2, '0');
        const code = `GVCT.${paramData.yearly_period_year}.${lastTwoDigits}`;
        const monthlyPeriodName = paramData.monthly_period_description;
        const name = `Giao việc chi tiết ${paramData.department_name} ${monthlyPeriodName}/` +
            `${paramData?.yearly_period_description}`;
        let version = code;
        
        if (isUpgrade && versionData) {
            const currentVersion = versionData;
            const versionParts = currentVersion.split('.');
            const lastPart = versionParts[3];
            const lastPartNum = parseInt(lastPart, 10) || 0;
            const newLastPart = String(lastPartNum + 1).padStart(2, '0');
            versionParts[3] = newLastPart;
            version = versionParts.join('.');
        } else {
            version = `${code}.01`;
        }

        dispatch(createRequestAssign({
            login: userInfo?.login,
            params: {
                ...(isUpgrade ? { upgrade: true } : {}),
                data: {
                    code,
                    name,
                    version,
                    monthly_period_id: paramData.monthly_period_id,
                    kpi_employee_id: paramData.kpi_employee_id,
                    kpi_plan_id: paramData.kpi_plan_id,
                    department_id: paramData.department_id,
                    items: [],
                    reassign_data: [],
                },
            },
        }, (result) => {
            if (result?.RESULT === 'SUCCESS' && history) {
                history.push({
                    pathname: `${PATH_ROUTE.createRequestAssign}/${result?.DATA?.record.id}`,
                    search: '?mode=edit',
                    state: {
                        componentType: 'EDIT',
                        departmentInfo: {
                            department_id: result?.DATA?.record.department_id.id,
                            department_name: result?.DATA?.record.department_id.name,
                            department_code: result?.DATA?.record.department_id.code,
                            yearly_period_year: result?.DATA?.record.yearly_period_id.year,
                        },
                        kpi_plan_id: result?.DATA?.record.kpi_plan_id,
                        kpi_employee_id: result?.DATA?.record.kpi_employee_id,
                    },
                });
            }
        }));
    };

    const handleCloseConfirm1 = () => {
        setOpenConfirmModal1(false);
        setRequestAssignId(null);
        setRequestAssignParams({});
    };

    const handleOpenConfirm1 = () => {
        if (history) {
            history.push({
                pathname: `${PATH_ROUTE.createRequestAssign}/${requestAssignId}`,
                search: '?mode=edit',
                state: {
                    componentType: 'EDIT',
                    departmentInfo: {
                        department_id: requestAssignParams.department_id,
                        department_name: requestAssignParams.department_name,
                        department_code: requestAssignParams.department_code,
                        yearly_period_year: requestAssignParams.yearly_period_year,
                    },
                    kpi_plan_id: requestAssignParams.kpi_plan_id,
                    kpi_employee_id: requestAssignParams.kpi_employee_id,
                },
            });
        }
    };

    const handleCloseConfirm2 = () => {
        setOpenConfirmModal2(false);
        setExistingRequestData(null);
        setRequestAssignParams({});
    };

    const handleOpenConfirm2 = () => {
        handleCreateRequestAssign(requestAssignParams, true, existingRequestData?.version);
    };

    const handleConfirmDelete = () => {
        if (!id) return;

        const params = {
            login: userInfo?.login,
            params: {
                record_id: Number(id),
            },
        };

        const callback = () => {
            setOpenDeleteModal();
            if (history) {
                history.push(PATH_ROUTE.employeeAssignConfig);
            }
        };

        dispatch(deleteEmployeeAssignAction(params, callback));
    };

    // Function chung để xử lý collect data và call API
    const handleSubmit = () => {
        // Collect data từ form
        if (!tableRef?.current?.collectFormData) {
            return;
        }

        const formData = tableRef.current.collectFormData();
        const rawItems = formData.items || [];
        const mergedItems = buildMergedItems(rawItems);

        // Nếu ở edit mode (có id và isEditMode), call API update
        if (id && isEditMode) {
            const updateData = buildUpdateData(mergedItems);
            dispatch(updateEmployeeAssignAction({
                login: userInfo?.login,
                id: Number(id),
                params: {
                    data: updateData,
                },
            }, history, () => {
                // Chuyển về mode view sau khi update thành công
                if (setIsEditMode) {
                    setIsEditMode(false);
                }
            }));
            return;
        }

        // Nếu không có id, call API create
        // Lấy thông tin từ queryParams hoặc từ upgradeData (case 3 từ check_create)
        const kpiAssignId = queryParams.kpi_assign_id || upgradeData?.kpi_assign_id;
        const departmentId = queryParams.department_id;
        const monthlyPeriodId = queryParams.monthly_period_id;
        const monthlyPeriodCode = queryParams.monthly_period_code;
        const isUpgrade = queryParams.isUpgrade === '1';

        if (!kpiAssignId || !departmentId || !monthlyPeriodId) {
            toastFail('Thiếu thông tin cần thiết để lưu dữ liệu');
            return;
        }

        // Generate code, name, version
        let lastTwoDigits = '01';
        if (monthlyPeriodCode) {
            const codeParts = monthlyPeriodCode.split('.');
            lastTwoDigits = codeParts[codeParts.length - 1] || '01';
        }
        
        // Lấy năm từ yearly_period_id nếu có, hoặc từ current year
        let year = new Date().getFullYear();
        
        // Ưu tiên lấy từ queryParams (case tạo mới hoặc nâng version)
        if (queryParams.yearly_period_name || queryParams.yearly_period_id) {
            // Parse năm từ yearly_period_name (thường là code như "2025.01")
            const yearlyPeriodName = queryParams.yearly_period_name || '';
            // Thử parse từ tên kỳ năm (ví dụ: "2025" từ "2025.01" hoặc "2025")
            const yearMatch = yearlyPeriodName.match(/^(\d{4})/);
            if (yearMatch) {
                year = parseInt(yearMatch[1], 10);
            } else if (isUpgrade && upgradeData?.current_version_data?.yearly_period_id) {
                // Nếu không parse được từ tên và là case upgrade, thử parse từ code trong upgradeData
                if (upgradeData.current_version_data.yearly_period_id.code) {
                    const codeMatch = upgradeData.current_version_data.yearly_period_id.code.match(/^(\d{4})/);
                    if (codeMatch) {
                        year = parseInt(codeMatch[1], 10);
                    }
                } else if (upgradeData.current_version_data.yearly_period_id.year) {
                    year = upgradeData.current_version_data.yearly_period_id.year;
                }
            }
        } else if (employeeAssignDetail?.yearly_period_id?.year) {
            year = employeeAssignDetail.yearly_period_id.year;
        } else if (employeeAssignDetail?.yearly_period_id?.code) {
            // Parse năm từ code (ví dụ: "2025" từ "2025.01")
            const yearMatch = employeeAssignDetail.yearly_period_id.code.match(/^(\d{4})/);
            if (yearMatch) {
                year = parseInt(yearMatch[1], 10);
            }
        } else if (isUpgrade && upgradeData?.current_version_data?.yearly_period_id) {
            // Fallback: lấy từ upgradeData nếu có (case upgrade)
            if (upgradeData.current_version_data.yearly_period_id.year) {
                year = upgradeData.current_version_data.yearly_period_id.year;
            } else if (upgradeData.current_version_data.yearly_period_id.code) {
                const yearMatch = upgradeData.current_version_data.yearly_period_id.code.match(/^(\d{4})/);
                if (yearMatch) {
                    year = parseInt(yearMatch[1], 10);
                }
            }
        }
        
        const code = `CT.${year}.${lastTwoDigits}`;
        const departmentName = queryParams.department_name || '';
        const periodName = queryParams.monthly_period_description || '';
        const yearName = queryParams.yearly_period_description || '';
        const name = `Phân bổ chỉ tiêu cá nhân ${departmentName} ${periodName}/${yearName}`;
        
        let version = code;
        
        if (isUpgrade && upgradeData?.current_version_data?.version) {
            const currentVersion = upgradeData.current_version_data.version;
            const versionParts = currentVersion.split('.');
            
            if (versionParts.length === 4) {
                const lastPart = versionParts[3];
                const lastPartNum = parseInt(lastPart, 10) || 0;
                const newLastPart = String(lastPartNum + 1).padStart(2, '0');
                versionParts[3] = newLastPart;
                version = versionParts.join('.');
            } else if (versionParts.length === 3) {
                version = `${currentVersion}.01`;
            } else {
                version = `${code}.01`;
            }
        } else {
            if (monthlyPeriodCode) {
                const codeParts = monthlyPeriodCode.split('.');
                const lastPart = codeParts[codeParts.length - 1] || '01';
                version = `CT.${year}.${lastPart}`;
            } else {
                version = `${code}.01`;
            }
        }

        // Call API để tạo mới
        const createData = {
            code,
            name,
            version,
            monthly_period_id: Number(monthlyPeriodId),
            kpi_assign_id: Number(kpiAssignId),
            department_id: Number(departmentId),
            items: mergedItems,
        };

        // Nếu là case upgrade/copy, thêm old_version_id
        // old_version_id luôn dùng id của phân bổ hiện tại
        if (isUpgrade && upgradeData?.current_version_data?.id) {
            createData.old_version_id = Number(upgradeData.current_version_data.id);
        }

        dispatch(createEmployeeAssignAction({
            login: userInfo?.login,
            params: {
                ...(isUpgrade ? { upgrade: true } : {}),
                data: createData,
            },
        }, history));
    };

    const handleSaveDraft = () => {
        handleSubmit();
    };

    const handleUpgradeVersion = async () => {
        setOpenUpgradeVersionModal(false);

        if (!newerKpiAssignId) {
            toastFail('Không tìm thấy thông tin bảng giao chỉ tiêu đơn vị mới');
            return;
        }

        try {
            const res = await executeConfirmAction({
                action: 'upgrade_version',
                login: userInfo?.login,
                id: Number(id),
                lastest_kpi_assign_id: newerKpiAssignId,
            });
            if (res?.data?.result?.RESULT !== 'SUCCESS') {
                toastFail(res?.data?.result?.MESSAGE || 'Cập nhật dữ liệu thất bại');
                return;
            }
            // Case 3: cập nhật lại dữ liệu thành công → reload lại dữ liệu chi tiết phân bổ
            toastSuccess('Cập nhật dữ liệu bảng phân bổ thành công');
            if (id && userInfo?.login) {
                dispatch(getEmployeeAssignDetailAction({
                    login: userInfo.login,
                    id: Number(id),
                }));
                if (setIsEditMode) {
                    setIsEditMode(true);
                }
            }
        } catch (error) {
            toastFail(error?.message || 'Đã có lỗi xảy ra khi cập nhật dữ liệu');
        }
    };

    const handleDeleteVersion = async () => {
        if (!id) return;

        const monthlyPeriodDesc = employeeAssignDetail?.monthly_period_id?.description || '';
        const yearlyPeriodDesc = employeeAssignDetail?.yearly_period_id?.description || '';
        const departmentCode = employeeAssignDetail?.department_id?.code || '';
        const departmentName = employeeAssignDetail?.department_id?.name || '';
        const version = employeeAssignDetail?.version || '';
        const customMessage =
            `Xoá bảng phân bổ chỉ tiêu ${monthlyPeriodDesc}/${yearlyPeriodDesc} `
            + `của đơn vị [${departmentCode}] – ${departmentName}, `
            + `phiên bản ${version} thành công.`;

        try {
            const res = await executeConfirmAction({
                action: 'force_delete',
                login: userInfo?.login,
                record_id: Number(id),
            });
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(customMessage);
                setOpenDeleteVersionModal(false);
                // Case 2: không gọi action_confirm, chỉ về màn list sau khi xóa
                if (history) history.push(PATH_ROUTE.employeeAssignConfig);
            } else {
                toastFail(res?.data?.result?.MESSAGE || 'Xoá bảng phân bổ chỉ tiêu cá nhân thất bại');
            }
        } catch (error) {
            toastFail(error?.message || 'Có lỗi xảy ra khi xóa bảng phân bổ chỉ tiêu cá nhân');
        }
    };

    const handleCloseUpgradeVersion = () => {
        setOpenUpgradeVersionModal(false);
        // Chỉ tắt popup, không redirect về list
    };

    const handleCloseDeleteVersion = () => {
        setOpenDeleteVersionModal(false);
        setDeleteVersionMessage(''); // Reset message khi đóng modal
        // Chỉ tắt popup, không redirect về list
    };

    const handleConfirm = () => {
        // Validate trước khi xác nhận
        if (tableRef?.current?.validateFormData) {
            const { blockingErrors, warningErrors } = tableRef.current.validateFormData();
            
            // Hiển thị warning message nếu có (nhưng vẫn cho phép xác nhận)
            if (warningErrors.length > 0) {
                toastFail('Chưa giao đủ chỉ tiêu');
                // Không return, vẫn tiếp tục xác nhận
            }
        }
        if (employeeAssignDetail?.state === 'draft') {
            checkBeforeConfirm({
                login: userInfo?.login,
                id: Number(id)
            }).then((response) => {
                // API trả: { result: { RESULT, DATA: { ... } } } hoặc (nếu đã unwrap) response.data = { RESULT, DATA }
                const raw = response?.data;
                const result = raw?.result ?? raw;
                const data = result?.DATA;

                // Ưu tiên xử lý theo DATA: nếu có success=false hoặc warning/action_required
                // thì coi là validation, không phải thành công.
                const hasValidation = data && (data.success === false || data.warning_code || data.action_required);

                if (hasValidation) {
                    // Validation 2: bảng giao đã huỷ/từ chối → hỏi xoá bảng phân bổ
                    if (data.warning_code === 'CONFIRM_CANCELLED_DELETE') {
                        // Lưu message từ API để hiển thị trong modal
                        const apiMessage = data?.message;
                        setDeleteVersionMessage(apiMessage);
                        setOpenDeleteVersionModal(true);
                        return;
                    }
                    // Validation 3: bảng giao đã nâng cấp phiên bản → hỏi cập nhật sang phiên bản mới
                    if (
                        data.warning_code === 'CONFIRM_VERSION_UPGRADED'
                        || data.action_required === 'upgrade_version'
                    ) {
                        setNewerKpiAssignId(data.newer_kpi_assign_id);
                        setOpenUpgradeVersionModal(true);
                        return;
                    }
                    // Validation 1: bảng giao đang chờ phê duyệt hoặc lỗi khác
                    // thì hiển thị message, không gọi action_confirm, rồi về list.
                    const message = data.message || result?.MESSAGE || 'Không thể xác nhận phân bổ chỉ tiêu cá nhân';
                    toastFail(message);
                    if (history) history.push(PATH_ROUTE.employeeAssignConfig);
                    return;
                }

                if (result?.RESULT === 'SUCCESS') {
                    proceedWithConfirm();
                } else {
                    toastFail(result?.MESSAGE || data?.message || 'Không thể xác nhận phân bổ chỉ tiêu cá nhân');
                }
            }).catch((error) => {
                toastFail(error?.message || 'Có lỗi xảy ra khi kiểm tra trước khi xác nhận');
            });
            return;
        }

        proceedWithConfirm();
    };

    const proceedWithConfirm = () => {
        // Nếu ở mode view, call API confirm
        if (isViewMode && id) {
            const params = {
                login: userInfo?.login,
                id: Number(id),
            };

            const callback = () => {
                // Sau khi xác nhận thành công, redirect về danh sách
                if (history) {
                    history.push(PATH_ROUTE.employeeAssignConfig);
                }
            };

            dispatch(confirmEmployeeAssignAction(params, callback));
            return;
        }

        // Nếu không có id (mode tạo mới hoặc nâng version), lưu nháp trước, sau đó confirm
        if (!id) {
            // Đã có id từ lần tạo trước (create thành công nhưng confirm lỗi) → chỉ gọi confirm, không gọi lại create
            if (pendingConfirmId) {
                const confirmParams = {
                    login: userInfo?.login,
                    id: Number(pendingConfirmId),
                };
                const confirmCallback = () => {
                    setPendingConfirmId(null);
                    if (history) {
                        history.push(PATH_ROUTE.employeeAssignConfig);
                    }
                };
                dispatch(confirmEmployeeAssignAction(confirmParams, confirmCallback));
                return;
            }

            // Collect data từ form
            if (!tableRef?.current?.collectFormData) {
                return;
            }

            const formData = tableRef.current.collectFormData();
            const rawItems = formData.items || [];
            const mergedItems = buildMergedItems(rawItems);

            // Lấy thông tin từ queryParams hoặc từ upgradeData (case 3 từ check_create)
            const kpiAssignId = queryParams.kpi_assign_id || upgradeData?.kpi_assign_id;
            const departmentId = queryParams.department_id;
            const monthlyPeriodId = queryParams.monthly_period_id;
            const monthlyPeriodCode = queryParams.monthly_period_code;
            const isUpgrade = queryParams.isUpgrade === '1';

            if (!kpiAssignId || !departmentId || !monthlyPeriodId) {
                toastFail('Thiếu thông tin cần thiết để lưu dữ liệu');
                return;
            }

            // Generate code, name, version (giống handleSubmit)
            let lastTwoDigits = '01';
            if (monthlyPeriodCode) {
                const codeParts = monthlyPeriodCode.split('.');
                lastTwoDigits = codeParts[codeParts.length - 1] || '01';
            }
            
            let year = new Date().getFullYear();
            
            // Ưu tiên lấy từ queryParams (case tạo mới hoặc nâng version)
            if (queryParams.yearly_period_name || queryParams.yearly_period_id) {
                // Parse năm từ yearly_period_name (thường là code như "2025.01")
                const yearlyPeriodName = queryParams.yearly_period_name || '';
                // Thử parse từ tên kỳ năm (ví dụ: "2025" từ "2025.01" hoặc "2025")
                const yearMatch = yearlyPeriodName.match(/^(\d{4})/);
                if (yearMatch) {
                    year = parseInt(yearMatch[1], 10);
                } else if (isUpgrade && upgradeData?.current_version_data?.yearly_period_id) {
                    // Nếu không parse được từ tên và là case upgrade, thử parse từ code trong upgradeData
                    if (upgradeData.current_version_data.yearly_period_id.code) {
                        const codeMatch = upgradeData.current_version_data.yearly_period_id.code.match(/^(\d{4})/);
                        if (codeMatch) {
                            year = parseInt(codeMatch[1], 10);
                        }
                    } else if (upgradeData.current_version_data.yearly_period_id.year) {
                        year = upgradeData.current_version_data.yearly_period_id.year;
                    }
                }
            } else if (employeeAssignDetail?.yearly_period_id?.year) {
                year = employeeAssignDetail.yearly_period_id.year;
            } else if (employeeAssignDetail?.yearly_period_id?.code) {
                const yearMatch = employeeAssignDetail.yearly_period_id.code.match(/^(\d{4})/);
                if (yearMatch) {
                    year = parseInt(yearMatch[1], 10);
                }
            } else if (isUpgrade && upgradeData?.current_version_data?.yearly_period_id) {
                // Fallback: lấy từ upgradeData nếu có (case upgrade)
                if (upgradeData.current_version_data.yearly_period_id.year) {
                    year = upgradeData.current_version_data.yearly_period_id.year;
                } else if (upgradeData.current_version_data.yearly_period_id.code) {
                    const yearMatch = upgradeData.current_version_data.yearly_period_id.code.match(/^(\d{4})/);
                    if (yearMatch) {
                        year = parseInt(yearMatch[1], 10);
                    }
                }
            }
            
            const code = `CT.${year}.${lastTwoDigits}`;
            
            const departmentName = queryParams.department_name || '';
            const periodName = queryParams.monthly_period_description || '';
            const yearName = queryParams.yearly_period_description || '';
            const name = `Phân bổ chỉ tiêu cá nhân ${departmentName} ${periodName}/${yearName}`;
            
            let version = code;
            
            if (isUpgrade && upgradeData?.current_version_data?.version) {
                const currentVersion = upgradeData.current_version_data.version;
                const versionParts = currentVersion.split('.');
                
                if (versionParts.length === 4) {
                    const lastPart = versionParts[3];
                    const lastPartNum = parseInt(lastPart, 10) || 0;
                    const newLastPart = String(lastPartNum + 1).padStart(2, '0');
                    versionParts[3] = newLastPart;
                    version = versionParts.join('.');
                } else if (versionParts.length === 3) {
                    version = `${currentVersion}.01`;
                } else {
                    version = `${code}.01`;
                }
            } else {
                if (monthlyPeriodCode) {
                    const codeParts = monthlyPeriodCode.split('.');
                    const lastPart = codeParts[codeParts.length - 1] || '01';
                    version = `CT.${year}.${lastPart}`;
                } else {
                    version = `${code}.01`;
                }
            }

            // Dòng confirm mới: tạo + xác nhận trong một call bằng submit: true (không gọi API confirm riêng)
            const createData = {
                code,
                name,
                version,
                monthly_period_id: Number(monthlyPeriodId),
                kpi_assign_id: Number(kpiAssignId),
                department_id: Number(departmentId),
                items: mergedItems,
            };

            // Nếu là case upgrade/copy, thêm old_version_id
            // old_version_id luôn dùng id của phân bổ hiện tại
            if (isUpgrade && upgradeData?.current_version_data?.id) {
                createData.old_version_id = Number(upgradeData.current_version_data.id);
            }

            const createCallback = () => {
                // Sau khi tạo + xác nhận thành công, quay về danh sách
                if (history) {
                    history.push(PATH_ROUTE.employeeAssignConfig);
                }
            };

            dispatch(createEmployeeAssignAction({
                login: userInfo?.login,
                params: {
                    ...(isUpgrade ? { upgrade: true } : {}),
                    submit: true, // Yêu cầu backend vừa lưu nháp vừa xác nhận
                    data: createData,
                },
            }, history, createCallback, true)); // skipDraftToast = true vì đang ở flow xác nhận
            return;
        }

        // Nếu ở edit mode thì update với submit=true
        // để vừa lưu vừa xác nhận, không gọi API confirm riêng.
        if (id && isEditMode) {
            const formData = tableRef.current.collectFormData();
            const rawItems = formData.items || [];
            const mergedItems = buildMergedItems(rawItems);
            const updateData = buildUpdateData(mergedItems);

            const updateCallback = () => {
                // Sau khi update + submit thành công, redirect về danh sách
                if (history) {
                    history.push(PATH_ROUTE.employeeAssignConfig);
                }
            };

            dispatch(updateEmployeeAssignAction({
                login: userInfo?.login,
                id: Number(id),
                params: {
                    submit: true, // backend sẽ hiểu là update + xác nhận luôn
                    data: updateData,
                },
            }, history, updateCallback, true)); // skipUpdateToast = true vì đang ở flow xác nhận
            return;
        }
    };

    // Render buttons cho mode view
    if (isViewMode) {
        // Nếu ở trạng thái active, cancel, hoặc inactive, chỉ hiển thị button Đóng và Xem tổng quan
        if (isReadOnlyState) {
            return (
                <>
                    <LoadingHelper openDialog={isLoadingAssign} />
                    <Box className='footer-area'>
                        <ButtonIconText
                            style={{
                                alignTtems: 'center',
                                width: 'unset',
                                height: 'unset',
                                padding: '9px 28px',
                                background: 'transparent',
                                borderRadius: '50px',
                            }}
                            styleTitle={{
                                color: '#005FAF',
                                fontSize: '16px',
                                fontWeight: '600',
                            }}
                            title='Đóng'
                            onClick={handleCancel}
                        />

                        <ButtonIconText
                            style={{
                                alignTtems: 'center',
                                width: 'unset',
                                height: 'unset',
                                padding: '9px 28px',
                                background: 'transparent',
                                borderRadius: '50px',
                                border: '1px solid #005FAF',
                            }}
                            styleTitle={{
                                color: '#005FAF',
                                fontSize: '16px',
                                fontWeight: '600',
                            }}
                            title='Xem tổng quan'
                            onClick={handleOpenOverview}
                        />

                        <ButtonIconText
                            style={{
                                alignTtems: 'center',
                                width: 'unset',
                                height: 'unset',
                                padding: '9px 28px',
                                background: '#005FAF',
                                borderRadius: '50px',
                                border: '1px solid #005FAF',
                            }}
                            styleTitle={{
                                color: '#fff',
                                fontSize: '16px',
                                fontWeight: '600',
                            }}
                            title='Giao việc chi tiết'
                            onClick={handleAssignWork}
                        />
                    </Box>
                    <PopupOverview
                        isOpen={openOverviewModal}
                        onClose={setOpenOverviewModal}
                        data={overviewData}
                    />
                    <PopupConfirm1
                        open={openConfirmModal1}
                        onClose={handleCloseConfirm1}
                        onOpenConfirm={handleOpenConfirm1}
                    />
                    <PopupConfirm2
                        open={openConfirmModal2}
                        onClose={handleCloseConfirm2}
                        onOpenConfirm={handleOpenConfirm2}
                        existingData={existingRequestData}
                    />
                </>
            );
        }

        // Các trạng thái khác (draft, ...) hiển thị đầy đủ buttons
        return (
            <>
                <LoadingHelper openDialog={isLoadingDelete || isLoadingConfirm} />
                <CommonDialog
                    open={openDeleteModal}
                    onClose={setOpenDeleteModal}
                    nameDialog=''
                    title='Thông báo'
                    icon={icons?.bigNoti}
                    maxWidth='xs'
                    paddingTitle='16px 16px 0 16px'
                    contentPadding='0 24px'
                    actionsPadding='0 24px 20px 24px'
                    titleStyle={{
                        margin: '20px 0 10px 0',
                    }}
                    primaryButton={{
                        text: 'Xoá',
                        variant: 'contained',
                        onClick: handleConfirmDelete,
                        width: '128px',
                    }}
                    secondaryButton={{
                        text: 'Không',
                        variant: 'outlined',
                        onClick: setOpenDeleteModal,
                        width: '128px',
                    }}
                >
                    <Box style={{ textAlign: 'center' }}>
                        <Typography
                            style={{
                                color: '#151515',
                                fontSize: '16px',
                                fontWeight: 400,
                                marginBottom: '16px',
                            }}
                        >
                            Bạn có muốn xóa bảng phân bổ chỉ tiêu cá nhân này không?
                        </Typography>
                    </Box>
                </CommonDialog>
                <Box className='footer-area'>
                    <ButtonIconText
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '9px 28px',
                            background: 'transparent',
                            borderRadius: '50px',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '16px',
                            fontWeight: '600',
                        }}
                        title='Đóng'
                        onClick={handleCancel}
                    />

                    <ButtonIconText
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '9px 28px',
                            background: 'transparent',
                            borderRadius: '50px',
                            border: '1px solid #005FAF',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '16px',
                            fontWeight: '600',
                        }}
                        title='Xem tổng quan'
                        onClick={handleOpenOverview}
                    />

                    <ButtonIconText
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '9px 28px',
                            background: 'transparent',
                            borderRadius: '50px',
                            border: '1px solid #005FAF',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '16px',
                            fontWeight: '600',
                        }}
                        title='Chỉnh sửa'
                        onClick={handleEdit}
                    />

                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 46px',
                            height: 'auto',
                            marginRight: 12,
                        }}
                        title='Xác nhận'
                        onClick={handleConfirm}
                    />

                    <ButtonIconText
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '9px 28px',
                            background: 'transparent',
                            borderRadius: '50px',
                            border: '1px solid #FF0000',
                        }}
                        styleTitle={{
                            color: '#FF0000',
                            fontSize: '16px',
                            fontWeight: '600',
                        }}
                        title='Xóa'
                        onClick={handleDelete}
                    />
                </Box>
                <PopupOverview
                    isOpen={openOverviewModal}
                    onClose={setOpenOverviewModal}
                    data={overviewData}
                />
                <PopupConfirm1
                    open={openConfirmModal1}
                    onClose={handleCloseConfirm1}
                    onOpenConfirm={handleOpenConfirm1}
                />
                <PopupConfirm2
                    open={openConfirmModal2}
                    onClose={handleCloseConfirm2}
                    onOpenConfirm={handleOpenConfirm2}
                    existingData={existingRequestData}
                />
                <CommonDialog
                    open={openUpgradeVersionModal}
                    onClose={handleCloseUpgradeVersion}
                    nameDialog=''
                    title='Thông báo'
                    icon={icons?.bigNoti}
                    maxWidth='xs'
                    paddingTitle='16px 16px 0 16px'
                    contentPadding='0 24px'
                    actionsPadding='0 24px 20px 24px'
                    titleStyle={{ margin: '20px 0 10px 0' }}
                    primaryButton={{
                        text: 'Đồng ý',
                        variant: 'contained',
                        onClick: handleUpgradeVersion,
                        width: '128px',
                    }}
                    secondaryButton={{
                        text: 'Không',
                        variant: 'outlined',
                        onClick: handleCloseUpgradeVersion,
                        width: '128px',
                    }}
                >
                    <Box style={{ textAlign: 'center' }}>
                        <Typography
                            style={{
                                color: '#151515',
                                fontSize: '16px',
                                fontWeight: 400,
                                marginBottom: '16px',
                            }}
                        >
                            Bảng giao chỉ tiêu đơn vị đã được cập nhật,
                            bạn có muốn cập nhật dữ liệu sang phiên bản mới không?
                        </Typography>
                    </Box>
                </CommonDialog>
                <CommonDialog
                    open={openDeleteVersionModal}
                    onClose={handleCloseDeleteVersion}
                    nameDialog=''
                    title='Thông báo'
                    icon={icons?.bigNoti}
                    maxWidth='xs'
                    paddingTitle='16px 16px 0 16px'
                    contentPadding='0 24px'
                    actionsPadding='0 24px 20px 24px'
                    titleStyle={{ margin: '20px 0 10px 0' }}
                    primaryButton={{
                        text: 'Đồng ý',
                        variant: 'contained',
                        onClick: handleDeleteVersion,
                        width: '128px',
                    }}
                    secondaryButton={{
                        text: 'Không',
                        variant: 'outlined',
                        onClick: handleCloseDeleteVersion,
                        width: '128px',
                    }}
                >
                    <Box style={{ textAlign: 'center' }}>
                        <Typography
                            style={{
                                color: '#151515',
                                fontSize: '16px',
                                fontWeight: 400,
                                marginBottom: '16px',
                            }}
                        >
                            {deleteVersionMessage}
                        </Typography>
                    </Box>
                </CommonDialog>
            </>
        );
    }

    // Render buttons cho mode create
    return (
        <>
            <LoadingHelper openDialog={isLoadingCreate || isLoadingUpdate} />
        <Box className='footer-area'>
            <ButtonIconText
                style={{
                    alignTtems: 'center',
                    width: 'unset',
                    height: 'unset',
                    padding: '9px 28px',
                    background: 'transparent',
                    borderRadius: '50px',
                }}
                styleTitle={{
                    color: '#005FAF',
                    fontSize: '16px',
                    fontWeight: '600',
                }}
                title='Đóng'
                onClick={handleCancel}
            />

                <ButtonIconText
                    style={{
                        alignTtems: 'center',
                        width: 'unset',
                        height: 'unset',
                        padding: '9px 28px',
                        background: 'transparent',
                        borderRadius: '50px',
                        border: '1px solid #005FAF',
                    }}
                    styleTitle={{
                        color: '#005FAF',
                        fontSize: '16px',
                        fontWeight: '600',
                    }}
                    title='Xem tổng quan'
                    onClick={handleOpenOverview}
                />

            <ButtonIconText
                style={{
                    alignTtems: 'center',
                    width: 'unset',
                    height: 'unset',
                    padding: '9px 28px',
                    background: 'transparent',
                    borderRadius: '50px',
                    border: '1px solid #005FAF',
                }}
                styleTitle={{
                    color: '#005FAF',
                    fontSize: '16px',
                    fontWeight: '600',
                }}
                title='Lưu nháp'
                onClick={handleSaveDraft}
            />

            <ButtonContainer
                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                style={{
                    backgroundColor: '#005FAF',
                    borderRadius: '50px',
                    padding: '10px 46px',
                    height: 'auto',
                    marginRight: 12,
                }}
                title='Xác nhận'
                onClick={handleConfirm}
            />
        </Box>
            <PopupOverview
                isOpen={openOverviewModal}
                onClose={setOpenOverviewModal}
                data={overviewData}
            />
            <PopupConfirm1
                open={openConfirmModal1}
                onClose={handleCloseConfirm1}
                onOpenConfirm={handleOpenConfirm1}
            />
            <PopupConfirm2
                open={openConfirmModal2}
                onClose={handleCloseConfirm2}
                onOpenConfirm={handleOpenConfirm2}
                existingData={existingRequestData}
            />
            <CommonDialog
                open={openUpgradeVersionModal}
                onClose={handleCloseUpgradeVersion}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0 24px'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{ margin: '20px 0 10px 0' }}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleUpgradeVersion,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCloseUpgradeVersion,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography style={{ color: '#151515', fontSize: '16px', fontWeight: 400, marginBottom: '16px' }}>
                        Bảng giao chỉ tiêu đơn vị đã được cập nhật, bạn có muốn cập nhật dữ liệu sang phiên bản mới
                        không?
                    </Typography>
                </Box>
            </CommonDialog>
            <CommonDialog
                open={openDeleteVersionModal}
                onClose={handleCloseDeleteVersion}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0 24px'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{ margin: '20px 0 10px 0' }}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleDeleteVersion,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCloseDeleteVersion,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography style={{ color: '#151515', fontSize: '16px', fontWeight: 400, marginBottom: '16px' }}>
                        {deleteVersionMessage}
                    </Typography>
                </Box>
            </CommonDialog>
        </>
    );
}
