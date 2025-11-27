import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE, STATE } from '../constant';
import { useHistory } from 'react-router-dom';
import { createRequestAction, addPlanAction } from '@services/actions/planList';
import { updatePlanApi } from '@services/apis/planListApi';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import _ from 'lodash';
import { toastSuccess, toastFail } from '@commons/utils';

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
    hasAnyWork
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
    const detailData = useSelector((state) => state?.planList?.detailData);

    const handleClose = () => {
        history.push({
            pathname: `${PATH_ROUTE.planConfig}`,
        });
    };
    
    const onChangeCheckbox = () => {
        setShowFormName(!showFormName);
    };

    // Button "Trình hiệu lực" - Call API create_request (hoặc create_plan + create_request nếu chưa có id)
    const onClickCreateRequest = _.throttle(() => {
        // Kiểm tra nếu ở mode CREATE và chưa có công việc nào được kéo sang
        if (componentType === COMPONENT_TYPE.CREATE && !id && hasAnyWork && !hasAnyWork()) {
            toastFail('Bạn chưa gán công việc vào mục tiêu');
            return;
        }
        
        setIsLoadingSavePlan && setIsLoadingSavePlan(true);
        
        // Callback để gọi create_request sau khi có planId
        const createRequestCallback = (planId) => {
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
    }, 2000);

    // Button "Lưu" - Call API create_plan hoặc update_plan
    const onClickSaveDraft = _.throttle(async () => {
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
                        items: planData.items // Chỉ gửi items khi update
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
                    toastFail('Cập nhật kế hoạch thất bại!');
                    setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                }
            } catch (error) {
                console.error('Update plan error:', error);
                toastFail('Cập nhật kế hoạch thất bại!');
                setIsLoadingSavePlan && setIsLoadingSavePlan(false);
            }
        } else {
            // Case: Không có id → Create plan (create mode)
            const params = {
                login: userInfo.login,
                params: {
                    data: planData
                }
            };

            setIsLoadingSavePlan && setIsLoadingSavePlan(true);
            
            const callback = (planId) => {
                setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                toastSuccess('Lưu kế hoạch thành công!');
                // Sau khi tạo thành công, redirect và chuyển sang VIEW mode
                if (planId) {
                    history.push({
                        pathname: `${PATH_ROUTE.createPlanConfig}/${planId}`,
                        state: { componentType: COMPONENT_TYPE.VIEW_DETAIL }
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
                            onTogglePreview && onTogglePreview();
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
        </Box>
    );
};

export default FooterCpn;
