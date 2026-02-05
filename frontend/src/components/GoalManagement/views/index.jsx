import React, { useEffect, useState, useMemo } from 'react';
import { Box, Typography, Button } from '@material-ui/core';
import { useLocation, useHistory, useParams } from 'react-router-dom';
import MainLayout from '@commons/MainLayout';
import GoalTableView from './GoalTableView';
import ButtonContainer from '@commons/Button/ButtonContainer';
import BoxStatus from '@helpers/BoxStatus';
import { LoadingHelper, LoadingPageComponent } from '@helpers/index';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { 
    getDetailTargetAction,
    getRequestTypesForObjective,
    getMonthlyPeriodList,
    submitObjectiveRequest,
} from '@services/actions/targetList';
import { exportExcelApiTarget } from '@services/apis/targetListApi';
import { toastSuccess, toastFail } from '@commons/utils';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import getDetailRequestIdFromChildren from '@helpers/getDetailRequestIdFromChildren';
import { COMPONENT_TYPE } from '../constant';
import FilterVersions from '../CreateTarget/FilterVersions/index.';

export default function ObjectiveDetailView() {
    const location = useLocation();
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const { id } = useParams();
    
    const searchParams = new URLSearchParams(location.search);
    // service_id từ URL có thể là string "1,2" (mảng join) hoặc "1" (single)
    const serviceIdParam = searchParams.get('service_id');
    const serviceIds = serviceIdParam 
        ? serviceIdParam.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id))
        : [];
    const serviceIdKey = serviceIdParam || ''; // Dùng toàn bộ string "71,72" cho localStorage key
    const serviceId = serviceIds.length > 0 ? serviceIds[0] : null; // ID đầu tiên cho backward compatible
    
    const yearlyPeriodId = searchParams.get('yearly_period_id');
    const departmentId = searchParams.get('department_id');
    
    // Lấy data từ location.state (khi navigate từ màn create)
    const stateData = location?.state || {};
    
    // Lấy data từ Redux (khi F5)
    const detailDataFromRedux = useSelector((state) => state?.targetList?.detailData);
    const listMissionFunctionFromRedux = useSelector((state) => state.targetList?.listMissionFunction);
    const targetMonthListFromRedux = useSelector((state) => state?.targetList?.targetMonthList);
    const isLoadingDetail = useSelector((state) => state?.targetList?.status?.isLoadingDetail);
    const isLoadingMission = useSelector((state) => state.targetList?.status?.isLoadingMission);
    const isLoadingSubmit = useSelector((state) => state?.targetList?.status?.isLoadingCreateTarget);
    
    // State để merge data từ nhiều nguồn
    const [objectiveData, setObjectiveData] = useState(stateData.objectiveData || null);
    const [listMissionFunction, setListMissionFunction] = useState(stateData.listMissionFunction || []);
    const [detailData, setDetailData] = useState(stateData.detailData || null);
    const [targetMonthList, setTargetMonthList] = useState(stateData.targetMonthList || []);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isExporting, setIsExporting] = useState(false);

    // Set Breadcrumb
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
                { label: 'Xem chi tiết', path: PATH_ROUTE.previewTarget },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    // Load data khi F5 (khi không có state)
    useEffect(() => {
        const isFromList = stateData.backUrl === PATH_ROUTE.targetList;
        
        // Nếu đến từ màn list -> PHẢI call API, clear sessionStorage
        if (isFromList) {
            
            // Reset state về null
            setObjectiveData(null);
            setListMissionFunction([]);
            setDetailData(null);
            setTargetMonthList([]);
            setIsInitialLoading(true);
            
            // Clear sessionStorage để không dùng data cũ
            const previewDataKey = `preview_objective_${serviceIdKey}_${yearlyPeriodId}_${departmentId}`;
            try {
                sessionStorage.removeItem(previewDataKey);
            } catch (error) {
                console.error('Error clearing sessionStorage:', error);
            }
            
            // Bắt buộc call API
            if (id && id !== 'null') {
                const params = {
                    login: userInfo.login,
                    id: Number(id),
                };
                dispatch(getDetailTargetAction({ params }));
            }
            
            if (serviceId) {
                const params = {
                    login: userInfo.login,
                    params: {
                        filter_conditions: {
                            keyword: '',
                            service_ids: serviceIds,
                        },
                    },
                };
                dispatch(getRequestTypesForObjective(params));
            }
            
            if (yearlyPeriodId) {
                const monthlyParams = {
                    login: userInfo.login,
                    params: {
                        yearly_period_id: Number(yearlyPeriodId),
                    },
                };
                dispatch(getMonthlyPeriodList(monthlyParams));
            }
            
            return; // Skip phần sessionStorage check bên dưới
        }
        
        // Nếu không phải từ màn list, thử load từ sessionStorage trước
        const previewDataKey = `preview_objective_${serviceId}_${yearlyPeriodId}_${departmentId}`;
        try {
            const savedData = sessionStorage.getItem(previewDataKey);
            if (savedData) {
                const parsed = JSON.parse(savedData);
                // Check xem data có đúng với id hiện tại không
                if (parsed.detailData?.id && String(parsed.detailData.id) === String(id)) {
                    setObjectiveData(parsed.objectiveData);
                    setListMissionFunction(parsed.listMissionFunction);
                    setDetailData(parsed.detailData);
                    setTargetMonthList(parsed.targetMonthList || []);
                    
                    // Dispatch detailData vào Redux để FilterVersions có thể đọc được
                    if (parsed.detailData) {
                        dispatch({
                            type: 'GET_DETAIL_TARGET_SUCCESS',
                            payload: { params: { DATA: parsed.detailData } }
                        });
                    }
                    
                    setIsInitialLoading(false);
                    return;
                } else {
                    sessionStorage.removeItem(previewDataKey);
                }
            }
        } catch (error) {
            console.error('Error loading from sessionStorage:', error);
        }
        
        const needToLoadData = !stateData.objectiveData || !stateData.listMissionFunction;
        
        if (needToLoadData) {
            
            // Load detail data nếu có id
            if (id && id !== 'null') {
                const params = {
                    login: userInfo.login,
                    id: Number(id),
                };
                dispatch(getDetailTargetAction({ params }));
            }
            
            // Load list mission function
            // Kiểm tra xem có phải đi từ detail request hoặc copy link (không có backUrl) không
            const isFromDetailRequest = stateData.backUrl && stateData.backUrl.startsWith('/request/detail');
            
            if (serviceId) {
                // CHỈ truyền objective_id và include_objectives khi có backUrl và KHÔNG phải từ detail request
                // Các trường hợp khác (copy link, F5, từ detail request) → KHÔNG truyền 2 trường đó
                const shouldIncludeObjective = stateData.backUrl && !isFromDetailRequest;
                
                const params = {
                    login: userInfo.login,
                    params: shouldIncludeObjective ? {
                        objective_id: id && id !== 'null' ? Number(id) : false,
                        include_objectives: true,
                        filter_conditions: {
                            keyword: '',
                            service_ids: serviceIds,
                        },
                    } : {
                        filter_conditions: {
                            keyword: '',
                            service_ids: serviceIds,
                        },
                    },
                };
                dispatch(getRequestTypesForObjective(params));
            }
            
            // Load monthly period list
            if (yearlyPeriodId) {
                const monthlyParams = {
                    login: userInfo.login,
                    params: {
                        yearly_period_id: Number(yearlyPeriodId),
                    },
                };
                dispatch(getMonthlyPeriodList(monthlyParams));
            }
        } else {
            // Nếu có data từ state (từ màn create/edit), sử dụng data đó
            setObjectiveData(stateData.objectiveData || null);
            setListMissionFunction(stateData.listMissionFunction || []);
            setDetailData(stateData.detailData || null);
            setTargetMonthList(stateData.targetMonthList || []);
            
            // Dispatch detailData vào Redux để FilterVersions có thể đọc được old_version_id
            if (stateData.detailData) {
                dispatch({
                    type: 'GET_DETAIL_TARGET_SUCCESS',
                    payload: { params: { DATA: stateData.detailData } }
                });
            }
            
            setIsInitialLoading(false);
        }
    }, []);
    
    // Update state khi Redux data thay đổi (sau khi load từ API)
    useEffect(() => {
        if (detailDataFromRedux && !stateData.detailData) {
            setDetailData(detailDataFromRedux);
            
            // Map detailData vào objectiveData
            const mappedObjectiveYears = (detailDataFromRedux.objective_year_item || []).map(yearItem => {
                const monthItemsGrouped = {};
                (yearItem.month_items || []).forEach(monthItem => {
                    const periodId = monthItem.monthly_period_id?.id;
                    if (!monthItemsGrouped[periodId]) {
                        monthItemsGrouped[periodId] = [];
                    }
                    monthItemsGrouped[periodId].push({
                        id: monthItem.id,
                        code: monthItem.code,
                        name: monthItem.name,
                    });
                });
                
                const detail_data = Object.keys(monthItemsGrouped).map(periodId => ({
                    monthly_period_id: Number(periodId),
                    detail_data: monthItemsGrouped[periodId]
                }));
                
                return {
                    id: yearItem.id,
                    name: yearItem.name,
                    code: yearItem.code,
                    type_id: yearItem.type_id?.id,
                    expect_result: yearItem.expect_result,
                    ratio: yearItem.ratio,
                    detail_data: detail_data
                };
            });
            
            setObjectiveData({
                code: detailDataFromRedux.code,
                name: detailDataFromRedux.name,
                version: detailDataFromRedux.version,
                service_id: detailDataFromRedux.service_id?.id,
                yearly_period_id: detailDataFromRedux.yearly_period_id?.id,
                department_id: detailDataFromRedux.department_id?.id,
                department_name: detailDataFromRedux.department_id?.name,
                department_code: detailDataFromRedux.department_id?.code,
                objective_years: mappedObjectiveYears
            });
        }
    }, [detailDataFromRedux]);
    
    useEffect(() => {
        if (listMissionFunctionFromRedux && !stateData.listMissionFunction) {
            setListMissionFunction(listMissionFunctionFromRedux);
        }
    }, [listMissionFunctionFromRedux]);
    
    useEffect(() => {
        if (targetMonthListFromRedux && targetMonthListFromRedux.length > 0) {
            setTargetMonthList(targetMonthListFromRedux);
        }
    }, [targetMonthListFromRedux]);

    // Check initial loading - khi nào call hết API xong thì set isInitialLoading = false
    useEffect(() => {
        // Nếu vẫn đang loading thì giữ nguyên loading state
        if (isLoadingMission || isLoadingDetail) {
            setIsInitialLoading(true);
            return;
        }

        // Check xem đã có data cần thiết chưa
        const hasMissionData = listMissionFunction && Array.isArray(listMissionFunction);
        const hasMonthlyData = targetMonthList && Array.isArray(targetMonthList);
        const hasDetailData = detailData && Object.keys(detailData).length > 0;
        const hasObjectiveData = objectiveData && Object.keys(objectiveData).length > 0;
        
        // Check xem detailData có đúng với id hiện tại không (tránh dùng data cũ)
        const isCorrectDetail = detailData && String(detailData.id) === String(id);
        
        // Nếu không đang loading và đã có đủ data ĐÚNG thì tắt loading
        if (!isLoadingMission && !isLoadingDetail && hasMissionData && hasMonthlyData && hasDetailData && hasObjectiveData && isCorrectDetail) {
            setIsInitialLoading(false);
        }
    }, [isLoadingMission, isLoadingDetail, listMissionFunction, targetMonthList, detailData, objectiveData, id]);
    
    // Kiểm tra xem có đến từ màn list không
    const isFromList = stateData.backUrl === PATH_ROUTE.targetList;
    const isDraft = detailData?.state === 'draft';
    
    // Logic hiển thị button:
    // - Từ list + draft → Hiển thị "Chỉnh sửa", "Trình hồ sơ", "Đóng"
    // - Từ create/edit (Xem trước) → Chỉ "Đóng"
    // - Không draft → Chỉ "Đóng"
    const showEditButton = isFromList && isDraft;
    const showSubmitButton = isFromList && isDraft;
    
    // Handlers
    const handleEdit = () => {
        // Navigate sang màn edit với đầy đủ query params và componentType
        const editUrl = `${PATH_ROUTE.createTarget}/${id}?service_id=${serviceIdParam}&yearly_period_id=${yearlyPeriodId}&department_id=${departmentId}`;
        history.push(editUrl, {
            componentType: COMPONENT_TYPE.EDIT, // Truyền EDIT để màn edit hiện đúng buttons
        });
    };
    
    const handleClose = () => {
        // Quay về màn trước đó
        const backUrl = stateData.backUrl;
        if (backUrl === PATH_ROUTE.targetList) {
            // Quay về list
            history.push(PATH_ROUTE.targetList);
        } else if (backUrl && backUrl.startsWith('/request/detail')) {
            // Quay về màn detail request
            history.push(backUrl);
        } else {
            // Quay về màn create/edit với state để giữ componentType và các thông tin khác
            // Nếu có backUrl, dùng nó. Nếu không, check id để quyết định path
            const editUrl = backUrl || (
                (id && id !== 'null')
                    ? `${PATH_ROUTE.createTarget}/${id}?service_id=${serviceIdParam}&yearly_period_id=${yearlyPeriodId}&department_id=${departmentId}`
                    : `${PATH_ROUTE.createTarget}/null?service_id=${serviceIdParam}&yearly_period_id=${yearlyPeriodId}&department_id=${departmentId}`
            );
            
            // Truyền lại componentType, departmentInfo, editType và objectiveData để màn create/edit hiển thị đúng
            // KHÔNG truyền selectedTarget để auto-select chức năng nhiệm vụ đầu tiên
            history.push(editUrl, {
                componentType: stateData.componentType,
                departmentInfo: stateData.departmentInfo,
                editType: stateData.editType,
                fromView: true, // Flag để báo đang back từ màn view
                preserveData: {
                    objectiveData: objectiveData,
                    listMissionFunction: listMissionFunction,
                    detailData: detailData,
                    targetMonthList: targetMonthList,
                    // KHÔNG truyền selectedTarget để TaskList auto-select item đầu tiên
                }
            });
        }
    };
    
    const handleSubmit = () => {
        // Call API trình hồ sơ
        
        const submitCallback = (submitResponse) => {
            // Navigate về màn list sau khi trình thành công
            history.push(`${PATH_ROUTE.detailRequestNew}/${submitResponse.DATA}`);
            


        };

        dispatch(submitObjectiveRequest({ id: Number(id), callback: submitCallback }));
    };

    // Handle Xuất tệp
    const handleExportFile = async () => {
        setIsExporting(true);
        try {
            const params = {
                login: userInfo.login,
                id: Number(id),
            };
            
            console.log('[Export] Calling API with params:', params);
            const response = await exportExcelApiTarget(params);
            
            if (response?.status === 200 && response?.data?.result) {
                const result = response.data.result;
                
                // Check nếu có file data (base64)
                if (result.DATA && result.DATA.file) {
                    // Convert base64 to blob
                    const base64Data = result.DATA.file;
                    const byteCharacters = atob(base64Data);
                    const byteNumbers = new Array(byteCharacters.length);
                    for (let i = 0; i < byteCharacters.length; i++) {
                        byteNumbers[i] = byteCharacters.charCodeAt(i);
                    }
                    const byteArray = new Uint8Array(byteNumbers);
                    const blob = new Blob([byteArray], { 
                        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
                    });
                    
                    // Tạo tên file từ code hoặc sử dụng tên mặc định
                    const fileName = result.DATA.file_name || `Muc_tieu_${objectiveData?.code || id}.xlsx`;
                    
                    // Download file
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = fileName;
                    document.body.appendChild(link);
                    link.click();
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);
                    
                    toastSuccess('Xuất tệp thành công');
                } else {
                    toastFail('Không có dữ liệu xuất tệp');
                }
            } else {
                toastFail('Xuất tệp thất bại');
            }
        } catch (error) {
            console.error('[Export] Error:', error);
            toastFail('Có lỗi xảy ra khi xuất tệp');
        } finally {
            setIsExporting(false);
        }
    };

    // Tạo departmentInfo từ detailData hoặc objectiveData để truyền vào FilterVersions
    const departmentInfo = useMemo(() => {
        if (detailData?.department_id && typeof detailData.department_id === 'object') {
            return {
                department_id: detailData.department_id.id,
                department_name: detailData.department_id.name,
                department_code: detailData.department_id.code,
                yearly_period_id: detailData.yearly_period_id?.id,
                yearly_period_description: detailData.yearly_period_id?.description || detailData.yearly_period_id?.code,
            };
        } else if (objectiveData?.department_id) {
            return {
                department_id: objectiveData.department_id,
                department_name: objectiveData.department_name,
                department_code: objectiveData.department_code,
                yearly_period_id: objectiveData.yearly_period_id,
                yearly_period_description: objectiveData.yearly_period_name,
            };
        }
        return null;
    }, [detailData, objectiveData]);

    // Hiển thị loading page khi đang load initial data
    if (isInitialLoading) {
        return (
            <MainLayout>
                <LoadingPageComponent />
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <LoadingHelper openDialog={isLoadingMission || isLoadingDetail || isLoadingSubmit || isExporting} />
            
            <Box style={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                minHeight: '100%',
            }}>
                {/* Header Section - Fixed */}
                <Box className='header-section-objective-detail' style={{ marginBottom: '16px', flexShrink: 0 }}>
                    <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                        <Typography
                            style={{
                                fontFamily: 'Inter',
                                fontSize: '24px',
                                fontWeight: 700,
                                color: '#000000',
                                lineHeight: '150%',
                                letterSpacing: '0px',
                            }}
                        >
                            {objectiveData?.name || 'Mục tiêu Khối Công nghệ thông tin 2025'}
                        </Typography>
                        
                        {/* Button Xuất tệp - Chỉ hiển thị khi có ID */}
                        {id && id !== 'null' && (
                            <Button
                                onClick={handleExportFile}
                                disabled={isExporting}
                                variant="outlined"
                                style={{
                                    color: isExporting ? '#ccc' : '#005FAF',
                                    borderColor: isExporting ? '#ccc' : '#005FAF',
                                    borderRadius: '50px',
                                    padding: '8px 24px',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    whiteSpace: 'nowrap',
                                    cursor: isExporting ? 'not-allowed' : 'pointer',
                                }}
                            >
                                {isExporting ? 'Đang xuất...' : 'Xuất tệp'}
                            </Button>
                        )}
                    </Box>

                    <Box style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: '16px' }}>
                        <BoxStatus status={detailData?.state || 'draft'} />

                        {/* Mã tờ trình - CHỈ hiển thị khi KHÔNG phải draft VÀ có request_id.id !== 0 VÀ name khác rỗng */}
                        { 
                         detailData?.state !== 'draft' && detailData?.request_id && detailData?.request_id?.name && (
                            <Box display="flex" alignItems="center">
                                <Typography
                                    style={{ 
                                        fontFamily: 'Inter',
                                        color: '#677383', 
                                        fontWeight: 400, 
                                        fontSize: '14px',
                                        lineHeight: '150%',
                                        marginRight: 4 
                                    }}
                                >
                                    Mã tờ trình:
                                </Typography>
                                <Typography
                                    onClick={() => {
                                        const parentId = detailData?.request_id?.id;
                                        if (parentId == null) return;
                                        const children = detailData?.children ?? detailData?.request_id?.children ?? [];
                                        const idUserLogin = userInfo?.id ?? userInfo?.uid;
                                        const targetId = getDetailRequestIdFromChildren(children, parentId, idUserLogin);
                                        const basePath = PATH_ROUTE.detailRequestNew.slice(1);
                                        window.open(`${process.env.REDIRECT_URL}${basePath}/${targetId}`, '_blank');
                                    }}
                                    style={{
                                        fontFamily: 'Inter',
                                        color: '#005FAF',
                                        fontWeight: 600,
                                        fontSize: '14px',
                                        lineHeight: '150%',
                                        cursor: detailData?.request_id?.id ? 'pointer' : 'default',
                                    }}
                                >
                                    {detailData?.request_id?.name}
                                </Typography>
                            </Box>
                        )}

                        {/* {objectiveData?.version && (
                            <Box display="flex" alignItems="center">
                                <Typography
                                    style={{ 
                                        fontFamily: 'Inter',
                                        color: '#677383', 
                                        fontWeight: 400, 
                                        fontSize: '14px',
                                        lineHeight: '150%',
                                        marginRight: 4 
                                    }}
                                >
                                    Mã phiên bản:
                                </Typography>
                                <Typography
                                    style={{
                                        fontFamily: 'Inter',
                                        color: '#005FAF',
                                        fontWeight: 600,
                                        fontSize: '14px',
                                        lineHeight: '150%',
                                    }}
                                >
                                    {objectiveData.version}
                                </Typography>
                            </Box>
                        )} */}
                    </Box>

                    {/* Filter Versions - Giống màn create/edit */}
                    <Box>
                        <FilterVersions 
                            componentType={COMPONENT_TYPE.DETAIL} 
                            dataTargetSubmenu={null}
                            objectiveData={objectiveData}
                            departmentInfo={departmentInfo}
                        />
                    </Box>
                </Box>
                
                {/* Scrollable Table Section - Takes most of the viewport */}
                <Box style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    minHeight: 0,
                    overflow: 'hidden',
                }}>
                    <Box className='box-container-table-goal' style={{
                        background: '#f6f6f6',
                        padding: '12px',
                        borderRadius: '16px 16px 0 0',
                        flex: 1,
                        overflowY: 'auto',
                        overflowX: 'hidden',
                        paddingRight: '8px',
                    }}>
                        {/* Bảng view chi tiết */}
                        <GoalTableView 
                            objectiveData={objectiveData}
                            listMissionFunction={listMissionFunction}
                            targetMonthList={targetMonthList}
                            extraInfo={detailData?.extra_info}
                        />
                    </Box>

                    {/* Footer - Always visible in viewport */}
                    <Box
                        className='footer-section-objective-detail'
                        style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            alignItems: 'center',
                            gap: '16px',
                            padding: '24px 18px',
                            background: '#fff',
                            borderTop: '1px solid #e3e3e3',
                            flexShrink: 0,
                        }}
                    >
                        {/* Button Đóng - Luôn hiển thị */}
                        <Button
                            onClick={handleClose}
                            style={{
                                padding: '0',
                                background: 'transparent',
                                color: '#005FAF',
                                fontSize: '16px',
                                fontWeight: '600',
                                minWidth: 'unset',
                                textTransform: 'capitalize',
                            }}
                        >
                            Đóng
                        </Button>
                        
                        {/* Button Chỉnh sửa - Chỉ hiển thị khi từ list và state = draft */}
                        {showEditButton && (
                            <ButtonContainer
                                onClick={handleEdit}
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#005FAF' }}
                                style={{
                                    backgroundColor: 'transparent',
                                    border: '1px solid #005FAF',
                                    borderRadius: '50px',
                                    padding: '10px 32px',
                                    height: 'auto',
                                }}
                                title='Chỉnh sửa'
                            />
                        )}
                        
                        {/* Button Trình hiệu lực - Chỉ hiển thị khi từ list và state = draft */}
                        {showSubmitButton && (
                            <ButtonContainer
                                onClick={handleSubmit}
                                disabled={isLoadingSubmit}
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                                style={{
                                    backgroundColor: '#005FAF',
                                    borderRadius: '50px',
                                    padding: '10px 32px',
                                    height: 'auto',
                                    opacity: isLoadingSubmit ? 0.6 : 1,
                                    cursor: isLoadingSubmit ? 'not-allowed' : 'pointer',
                                }}
                                title='Trình hiệu lực'
                            />
                        )}
                    </Box>
                </Box>
            </Box>
        </MainLayout>
    );
}

