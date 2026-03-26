import React, { useState, useCallback, useRef } from 'react';
import { Box, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE, STATE } from '../constant';
import { useHistory } from 'react-router-dom';
import { createRequestAction, addPlanAction, deletePlanAction } from '@services/actions/planList';
import { updatePlanApi } from '@services/apis/planListApi';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import _ from 'lodash';
import { toastSuccess, toastFail } from '@commons/utils';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import { Typography } from '@material-ui/core';

const FooterCpn = ({ 
    componentType, 
    isReadOnly, 
    handleEdit, 
    id, 
    collectPlanData, 
    setIsLoadingSavePlan,
    handleAfterSave,
    isPreviewMode,
    onTogglePreview,
    handleSubmitForApproval,
    hasAnyWork,
    backUrl,
    upgrade,
    planDataFromQuery
}) => {
    const {
        formState: { errors },
        control,
        clearErrors,
    } = useForm({
        resolver: yupResolver(),
    });

    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    const [showFormName, setShowFormName] = useState(true);
    const [showConfirmDeleteDialog, setShowConfirmDeleteDialog] = useState(false);
    const [showConfirmInactiveDialog, setShowConfirmInactiveDialog] = useState(false);
    const detailData = useSelector((state) => state?.planList?.detailData);

    const handleClose = () => {
        // Nếu có backUrl từ màn chi tiết công việc thì quay lại đó
        if (backUrl) {
            history.push(backUrl);
        } else {
            // Giữ nguyên logic cũ
            history.push({
                pathname: `${PATH_ROUTE.planConfig}`,
            });
        }
    };
    
    const onChangeCheckbox = () => {
        setShowFormName(!showFormName);
    };

    // Sử dụng useRef để lưu throttled function, tránh tạo lại mỗi lần render
    const throttledCreateRequestRef = useRef(null);
    const throttledSaveDraftRef = useRef(null);
    
    // Hàm chung để gọi API trình hiệu lực
    const executeCreateRequest = useCallback(() => {
        // Callback để gọi create_request sau khi có planId
        const createRequestCallback = (planId) => {
            if (!planId) {
                setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                return;
            }
            
            setIsLoadingSavePlan && setIsLoadingSavePlan(true);
            
            const params = {
                login: userInfo.login,
                id: Number(planId),
            };

            const callback = (data) => {
                setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                history.push(`${PATH_ROUTE.detailRequestNew}/${data}`);
            };
            
            const errorCallback = () => {
                setIsLoadingSavePlan && setIsLoadingSavePlan(false);
            };
            
            dispatch(createRequestAction({ params, callback, errorCallback }));
        };

        // Error callback chung
        const errorCallback = () => {
            setIsLoadingSavePlan && setIsLoadingSavePlan(false);
        };
        
        // Gọi handleSubmitForApproval (sẽ tự động xử lý create_plan nếu cần)
        // Không set loading ở đây, để handleSubmitForApproval tự quản lý
        if (handleSubmitForApproval) {
            handleSubmitForApproval(createRequestCallback, errorCallback);
        } else {
            // Fallback nếu không có handleSubmitForApproval
            setIsLoadingSavePlan && setIsLoadingSavePlan(true);
            createRequestCallback(id || detailData?.id);
        }
    }, [
        setIsLoadingSavePlan,
        userInfo.login,
        history,
        dispatch,
        handleSubmitForApproval,
        id,
        detailData?.id
    ]);

    // Reset throttled handlers khi các điều kiện thay đổi để tránh giữ closure cũ
    React.useEffect(() => {
        throttledCreateRequestRef.current = null;
        throttledSaveDraftRef.current = null;
    }, [componentType, id, hasAnyWork, executeCreateRequest]);

    // Button "Trình hiệu lực" - Call API create_request (hoặc create_plan + create_request nếu chưa có id)
    const onClickCreateRequest = useCallback(() => {
        // Tạo throttled function chỉ một lần
        if (!throttledCreateRequestRef.current) {
            throttledCreateRequestRef.current = _.throttle(() => {
                try {
                    // Kiểm tra nếu ở mode CREATE và chưa có công việc nào được kéo sang
                    if (componentType === COMPONENT_TYPE.CREATE && !id && hasAnyWork && !hasAnyWork()) {
                        toastFail('Bạn chưa gán công việc vào mục tiêu');
                        return;
                    }
                    
                    // Kiểm tra trường kpi_objective_main_id.state
                    const checkKpiObjectiveState = () => {
                        if (detailData.kpi_objective_main_id?.state === 'cancel' ||
                            detailData.kpi_objective_main_id?.state === 'refuse') {
                            return true;
                        }
                        return false;
                    };
                    
                    if (checkKpiObjectiveState()) {
                        // Hiển thị dialog confirm
                        setShowConfirmDeleteDialog(true);
                        return;
                    }
                    
                    // Kiểm tra nếu state = 'inactive' thì hiển thị popup cảnh báo
                    if (detailData.kpi_objective_main_id?.state === 'inactive') {
                        setShowConfirmInactiveDialog(true);
                        return;
                    }
                    
                    // Nếu không có cảnh báo nào, gọi API trình hiệu lực trực tiếp
                    executeCreateRequest();
                } catch (error) {
                    console.error('Error in onClickCreateRequest:', error);
                    setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                    toastFail('Đã có lỗi xảy ra khi trình hiệu lực');
                }
            }, 2000);
        }
        
        // Gọi throttled function
        throttledCreateRequestRef.current();
    }, [
        componentType, 
        id, 
        hasAnyWork, 
        setIsLoadingSavePlan, 
        userInfo.login, 
        history, 
        dispatch, 
        handleSubmitForApproval, 
        detailData?.id,
        detailData?.kpi_objective_main_id?.state,
        executeCreateRequest
    ]);

    // Button "Lưu" - Call API create_plan hoặc update_plan
    const onClickSaveDraft = useCallback(() => {
        if (!throttledSaveDraftRef.current) {
            throttledSaveDraftRef.current = _.throttle(async () => {
                // Kiểm tra nếu ở mode CREATE và chưa có công việc nào được kéo sang
                if (componentType === COMPONENT_TYPE.CREATE && !id && hasAnyWork && !hasAnyWork()) {
                    toastFail('Bạn chưa gán công việc vào mục tiêu');
                    return;
                }
                
                // Collect data từ Mainleft
                const planData = collectPlanData ? collectPlanData() : null;
                
                if (!planData) {
                    return;
                }

                if (id) {
                    // Case: Có id → Update plan (edit mode)
                    const params = {
                        login: userInfo.login,
                        id: Number(id),
                        params: {
                            data: {
                                items: planData.items,
                                additional_objective_ids: planData.additional_objective_ids
                            }
                        }
                    };

                    setIsLoadingSavePlan && setIsLoadingSavePlan(true);
                    try {
                        const response = await updatePlanApi(params);
                        if (response?.data?.result?.RESULT === 'SUCCESS') {
                            toastSuccess('Cập nhật kế hoạch thành công!');
                            setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                            // Sau khi lưu thành công, chuyển sang VIEW mode
                            handleAfterSave && handleAfterSave();
                        } else {
                            // Hiển thị toast lỗi với message từ API
                            const errorMessage = response?.data?.result?.MESSAGE || 'Cập nhật kế hoạch thất bại!';
                            toastFail(errorMessage);
                            setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                        }
                    } catch (error) {
                        console.error('Update plan error:', error);
                        const errorMessage = error?.response?.data?.result?.MESSAGE || 'Cập nhật kế hoạch thất bại!';
                        toastFail(errorMessage);
                        setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                    }
                } else {
                    // Case: Không có id → Create plan (create mode)
                    const params = {
                        login: userInfo.login,
                        params: {
                            data: planData,
                            ...(upgrade ? { upgrade: true } : {})
                        }
                    };

                    // Kiểm tra nếu case = 2 và case_type = "can_upgrade" thì thêm upgrade và objective_month_main_id
                    if (planDataFromQuery?.case === 2 && planDataFromQuery?.case_type === 'can_upgrade') {
                        params.params.upgrade = true;
                        const objectiveMonthMainId =
                            planDataFromQuery?.lastest_division_objective_data?.objective_month_main_id
                            ?? planDataFromQuery?.current_version_data?.objective_month_main_id;
                        if (objectiveMonthMainId) {
                            params.params.data.objective_month_main_id = objectiveMonthMainId;
                        }
                    }

                    setIsLoadingSavePlan && setIsLoadingSavePlan(true);
                    
                    const callback = (planId) => {
                        setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                        toastSuccess('Lưu kế hoạch thành công!');
                        // Tạo mới hoàn toàn: sau khi lưu vẫn ở mode chỉnh sửa
                        if (planId) {
                            history.push({
                                pathname: `${PATH_ROUTE.createPlanConfig}/${planId}`,
                                state: { componentType: COMPONENT_TYPE.EDIT }
                            });
                        }
                    };

                    const errorCallback = () => {
                        setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                    };

                    // Dispatch với errorCallback
                    dispatch(addPlanAction({ params, callback, errorCallback }));
                }
            }, 2000);
        }
        
        throttledSaveDraftRef.current();
    }, [
        componentType,
        id,
        hasAnyWork,
        collectPlanData,
        setIsLoadingSavePlan,
        handleAfterSave,
        userInfo.login,
        history,
        dispatch
    ]);

    // Xử lý khi user xác nhận xóa kế hoạch
    const handleConfirmDelete = useCallback(() => {
        setShowConfirmDeleteDialog(false);
        
        const params = {
            login: userInfo.login,
            params: {
                plan_id: id || detailData?.id,
            },
        };

        const callback = () => {
            // Tạo message với thông tin từ detailData
            const monthlyPeriod = detailData?.monthly_period_id?.description || '';
            const yearlyPeriod = detailData?.yearly_period_id?.description || '';
            const departmentCode = detailData?.department_id?.code || '';
            const departmentName = detailData?.department_id?.name || '';
            const version = detailData?.version || '';
            
            const message = `Xoá kế hoạch ${monthlyPeriod}/${yearlyPeriod} của đơn vị ${departmentCode} – ${departmentName}, phiên bản ${version} thành công.`;
            
            toastSuccess(message);
            // Redirect về trang danh sách
            history.push({
                pathname: `${PATH_ROUTE.planConfig}`,
            });
        };
        
        dispatch(deletePlanAction({ params, callback }));
    }, [userInfo.login, id, detailData?.id, history, dispatch]);

    // Xử lý khi user hủy xóa
    const handleCancelDelete = useCallback(() => {
        setShowConfirmDeleteDialog(false);
    }, []);

    // Xử lý khi user đồng ý trình hiệu lực khi state = 'inactive'
    const handleConfirmInactive = useCallback(() => {
        setShowConfirmInactiveDialog(false);
        executeCreateRequest();
    }, [executeCreateRequest]);

    // Xử lý khi user hủy trình hiệu lực khi state = 'inactive'
    const handleCancelInactive = useCallback(() => {
        setShowConfirmInactiveDialog(false);
    }, []);

    return (
        <Box className='wrap-bottom'>
            <Box />

            <Box className='bottom-right'>
                <Button
                    style={{
                        padding: '0',
                        background: 'transparent',
                        color: '#005FAF',
                        fontSize: '16px',
                        fontWeight: '600',
                        minWidth: 'unset',
                        textTransform: 'capitalize',
                    }}
                    onClick={handleClose}
                >
                    Đóng
                </Button>

                {/* Button "Xem tổng quan" - Hiển thị ở tất cả mode */}
                {([
                    COMPONENT_TYPE.EDIT, 
                    COMPONENT_TYPE.CLONE, 
                    COMPONENT_TYPE.CREATE,
                    COMPONENT_TYPE.VIEW_DETAIL
                ].includes(componentType) || isReadOnly) && (
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#005FAF' }}
                        style={{
                            backgroundColor: '#fff',
                            border: '1px solid #005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        onClick={() => {
                            // Nếu đang ở preview mode và click "Đóng xem tổng quan", check backUrl
                            if (isPreviewMode && backUrl) {
                                // Quay lại màn chi tiết công việc
                                history.push(backUrl);
                            } else {
                                // Toggle preview mode bình thường
                                onTogglePreview && onTogglePreview();
                            }
                        }}
                        title={isPreviewMode ? 'Đóng xem tổng quan' : 'Xem tổng quan'}
                    />
                )}

                {/* Button "Lưu" - Ẩn khi state = 'wait' hoặc preview mode */}
                {[COMPONENT_TYPE.EDIT, COMPONENT_TYPE.CLONE, COMPONENT_TYPE.CREATE].includes(componentType) 
                    && (!id || detailData?.state !== 'wait') 
                    && !isPreviewMode && (
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#005FAF' }}
                        style={{
                            backgroundColor: '#fff',
                            border: '1px solid #005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        onClick={onClickSaveDraft}
                        title='Lưu'
                    />
                )}

                {isReadOnly && detailData?.state === STATE.DRAFF &&
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#005FAF' }}
                        style={{
                            backgroundColor: '#fff',
                            border: '1px solid #005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        onClick={handleEdit}
                        title='Chỉnh sửa'
                    />
                }

                {/* Button "Trình hiệu lực" - Hiển thị khi:
                    1. componentType là EDIT/CLONE/CREATE và state !== 'wait', hoặc
                    2. state = 'draft' (đang soạn thảo) - Ẩn khi preview mode hoặc state = 'wait' */}
                {(
                    (
                        [COMPONENT_TYPE.EDIT, COMPONENT_TYPE.CLONE, COMPONENT_TYPE.CREATE].includes(componentType) 
                        && (!id || detailData?.state !== 'wait')
                    ) || 
                    detailData?.state === STATE.DRAFF
                ) && !isPreviewMode && (
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        onClick={onClickCreateRequest}
                        title='Trình hiệu lực'
                    />
                )}
            </Box>
            
            {/* Dialog xác nhận xóa kế hoạch */}
            <CommonDialog
                open={showConfirmDeleteDialog}
                onClose={handleCancelDelete}
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth="xs"
                paddingTitle="16px 16px 0 16px"
                contentPadding="0"
                actionsPadding="0 24px 20px 24px"
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleConfirmDelete,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCancelDelete,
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
                        Phiên bản mục tiêu tương ứng đã bị huỷ, bạn có muốn xoá kế hoạch không?
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Dialog cảnh báo khi state = 'inactive' */}
            <CommonDialog
                open={showConfirmInactiveDialog}
                onClose={handleCancelInactive}
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth="xs"
                paddingTitle="16px 16px 0 16px"
                contentPadding="0"
                actionsPadding="0 24px 20px 24px"
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleConfirmInactive,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: handleCancelInactive,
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
                        Mục tiêu đã được nâng cấp phiên bản, bạn có tiếp tục trình hiệu lực không?
                    </Typography>
                </Box>
            </CommonDialog>
        </Box>
    );
};

export default FooterCpn;
