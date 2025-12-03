import { icons } from '@assets/index';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { LoadingHelper } from '@helpers/index';
import { Box, Typography } from '@material-ui/core';
import CommonDialog from '@newCommon/Dialog';
import useToggle from '@newCommon/useToggle';
import {
  confirmEmployeeAssignAction,
  createEmployeeAssignAction,
  deleteEmployeeAssignAction,
  updateEmployeeAssignAction
} from '@services/actions/employeeAssignConfig';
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

    const isViewMode = !!id && !isEditMode;
    
    // Kiểm tra trạng thái của bản ghi
    const recordState = employeeAssignDetail?.state || '';
    const isReadOnlyState = recordState === 'active' || recordState === 'cancel' || recordState === 'inactive';

    const handleCancel = () => {
        if (isEditMode && setIsEditMode) {
            // Nếu đang ở mode edit, reset về mode view
            setIsEditMode(false);
        } else if (history) {
            // Nếu ở mode view hoặc create, quay lại danh sách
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
        const items = formData.items || [];

        // Nếu ở edit mode (có id và isEditMode), call API update
        if (id && isEditMode) {
            dispatch(updateEmployeeAssignAction({
                login: userInfo?.login,
                id: Number(id),
                params: {
                    data: {
                        items,
                    },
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
        // Lấy thông tin từ queryParams hoặc từ employeeAssignDetail nếu có id
        const kpiAssignId = queryParams.kpi_assign_id;
        const departmentId = queryParams.department_id;
        const monthlyPeriodId = queryParams.monthly_period_id;

        if (!kpiAssignId || !departmentId || !monthlyPeriodId) {
            toastFail('Thiếu thông tin cần thiết để lưu dữ liệu');
            return;
        }

        // Generate code, name, version
        // Code: [CT] + [Kỳ năm] + [2 ký tự cuối ID kỳ kế hoạch]
        // Ví dụ: CT.2025.01
        const monthlyPeriodIdStr = String(monthlyPeriodId);
        const lastTwoDigits = monthlyPeriodIdStr.slice(-2).padStart(2, '0');
        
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
        
        // Name: Phân bổ chỉ tiêu cá nhân + [Tên đơn vị] + Kỳ + [Tên kỳ kế hoạch] + "," + [tên kỳ năm]
        // Ví dụ: Phân bổ chỉ tiêu cá nhân phòng Công nghệ thông tin Kỳ tháng 9,2025
        const departmentName = queryParams.department_name || '';
        const periodName = queryParams.period_name || '';
        const yearName = String(year);
        const name = `Phân bổ chỉ tiêu cá nhân ${departmentName} Kỳ ${periodName},${yearName}`;
        
        // Version: 
        // - Nếu là case nâng version (isUpgrade=1 và có upgradeData): 
        //   lấy version từ current_version_data và tăng phần cuối lên 1
        // - Nếu không: thêm .01 vào cuối code
        let version = code;
        const isUpgrade = queryParams.isUpgrade === '1';
        
        if (isUpgrade && upgradeData?.current_version_data?.version) {
            // Lấy version từ current_version_data (ví dụ: "CT.2025.48" hoặc "CT.2025.48.01")
            const currentVersion = upgradeData.current_version_data.version;
            const versionParts = currentVersion.split('.');
            
            // Nếu version có 4 phần (CT.2025.48.01), tăng phần cuối lên 1
            if (versionParts.length === 4) {
                const lastPart = versionParts[3];
                const lastPartNum = parseInt(lastPart, 10) || 0;
                const newLastPart = String(lastPartNum + 1).padStart(2, '0');
                versionParts[3] = newLastPart;
                version = versionParts.join('.');
            } else if (versionParts.length === 3) {
                // Nếu version chỉ có 3 phần (CT.2025.48), thêm .01
                version = `${currentVersion}.01`;
            } else {
                // Fallback: thêm .01 vào cuối
                version = `${code}.01`;
            }
        } else {
            // Thêm .01 vào cuối code
            version = `${code}.01`;
        }

        // Call API để tạo mới
        const createData = {
            code,
            name,
            version,
            monthly_period_id: Number(monthlyPeriodId),
            kpi_assign_id: Number(kpiAssignId),
            department_id: Number(departmentId),
            items,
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
        // Validate trước khi lưu nháp (giống như button Xác nhận)
        if (tableRef?.current?.validateFormData) {
            const errors = tableRef.current.validateFormData();
            
            if (errors.length > 0) {
                // Hiển thị tất cả các lỗi trong một toast
                const errorMessages = errors.map((error) => `${error.kpiName}: ${error.message}`);
                const errorMessage = errorMessages.join('\n');
                toastFail(errorMessage);
                return;
            }
        }
        
        handleSubmit();
    };

    const handleConfirm = () => {
        // Validate trước khi xác nhận (bao gồm check giao chỉ tiêu)
        if (tableRef?.current?.validateFormData) {
            const errors = tableRef.current.validateFormData();
            
            if (errors.length > 0) {
                // Hiển thị tất cả các lỗi trong một toast
                const errorMessages = errors.map((error) => `${error.kpiName}: ${error.message}`);
                const errorMessage = errorMessages.join('\n');
                toastFail(errorMessage);
                return;
            }
        }

        // Validate warnings (Chưa giao đủ chỉ tiêu)
        if (tableRef?.current?.validateWarnings) {
            const warnings = tableRef.current.validateWarnings();
            
            if (warnings.length > 0) {
                toastFail('Chưa giao đủ chỉ tiêu');
                return;
            }
        }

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
            // Collect data từ form
            if (!tableRef?.current?.collectFormData) {
                return;
            }

            const formData = tableRef.current.collectFormData();
            const items = formData.items || [];

            // Lấy thông tin từ queryParams
            const kpiAssignId = queryParams.kpi_assign_id;
            const departmentId = queryParams.department_id;
            const monthlyPeriodId = queryParams.monthly_period_id;

            if (!kpiAssignId || !departmentId || !monthlyPeriodId) {
                toastFail('Thiếu thông tin cần thiết để lưu dữ liệu');
                return;
            }

            // Generate code, name, version (giống handleSubmit)
            const monthlyPeriodIdStr = String(monthlyPeriodId);
            const lastTwoDigits = monthlyPeriodIdStr.slice(-2).padStart(2, '0');
            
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
            const periodName = queryParams.period_name || '';
            const yearName = String(year);
            const name = `Phân bổ chỉ tiêu cá nhân ${departmentName} Kỳ ${periodName},${yearName}`;
            
            // Version logic (giống handleSubmit)
            let version = code;
            const isUpgrade = queryParams.isUpgrade === '1';
            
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
                version = `${code}.01`;
            }

            // Call API create với callback để sau khi tạo thành công, gọi API confirm
            const createCallback = (recordId) => {
                if (recordId) {
                    // Sau khi lưu nháp thành công, gọi API confirm
                    const confirmParams = {
                        login: userInfo?.login,
                        id: Number(recordId),
                    };

                    const confirmCallback = () => {
                        // Sau khi xác nhận thành công, redirect về danh sách
                        if (history) {
                            history.push(PATH_ROUTE.employeeAssignConfig);
                        }
                    };

                    dispatch(confirmEmployeeAssignAction(confirmParams, confirmCallback));
                }
            };

            const createData = {
                code,
                name,
                version,
                monthly_period_id: Number(monthlyPeriodId),
                kpi_assign_id: Number(kpiAssignId),
                department_id: Number(departmentId),
                items,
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
            }, history, createCallback, true)); // skipDraftToast = true vì đang ở flow xác nhận
            return;
        }

        // Nếu ở edit mode (có id và isEditMode), update trước rồi confirm
        if (id && isEditMode) {
            const formData = tableRef.current.collectFormData();
            const items = formData.items || [];

            const updateCallback = () => {
                // Sau khi update thành công, gọi API confirm
                const confirmParams = {
                    login: userInfo?.login,
                    id: Number(id),
                };

                const confirmCallback = () => {
                    // Sau khi xác nhận thành công, redirect về danh sách
                    if (history) {
                        history.push(PATH_ROUTE.employeeAssignConfig);
                    }
                };

                dispatch(confirmEmployeeAssignAction(confirmParams, confirmCallback));
            };

            dispatch(updateEmployeeAssignAction({
                login: userInfo?.login,
                id: Number(id),
                params: {
                    data: {
                        items,
                    },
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
                    </Box>
                    <PopupOverview
                        isOpen={openOverviewModal}
                        onClose={setOpenOverviewModal}
                        data={overviewData}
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
                title='Xác nhận'
                onClick={handleConfirm}
            />
        </Box>
            <PopupOverview
                isOpen={openOverviewModal}
                onClose={setOpenOverviewModal}
                data={overviewData}
            />
        </>
    );
}
