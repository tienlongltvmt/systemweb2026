import React, { useEffect, useState } from 'react';
import { Box } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Mainleft from './Mainleft';
import ListWork from './ListWork';
import FooterCpn from './Footer';
import PopupAddInfor from './PopupAddInfor';
import ViewTarget from './ViewTarget';
import ViewWork from './ViewWork';
import FormAddWork from './FormAddWork';
import { useLocation } from 'react-router-dom';
import { COMPONENT_TYPE, SIDEBAR_TYPE } from '../constant';
import './index.scss';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useParams } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import { getObjectiveMonthItemDetail } from '@services/actions/planList';
import { PATH_ROUTE } from '@constants/pathRoute';
import { apiGetDetailRequestV2 } from '@services/apis/work';
import { toastFail } from '@commons/utils';
import { useTranslation } from 'react-i18next';

export default function DeclarePlan() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();

    const objectiveMonthItemDetail = useSelector(
        (state) => state?.planList?.objectiveMonthItemDetail
    );
    const detailData = useSelector((state) => state?.planList?.detailData);

    // console.log('objectiveMonthItemDetail >', objectiveMonthItemDetail);

    const location = useLocation();
    const componentType = location?.state?.componentType || COMPONENT_TYPE.VIEW_DETAIL;
    const rootElement = location?.state?.rootElement || 1;
    const isReadOnly = [COMPONENT_TYPE.SUB_MENU, COMPONENT_TYPE.VIEW_DETAIL].includes(
        componentType
    );
    // id lấy từ url
    const { id } = useParams();
    // console.log('componentType, ', componentType);
    // console.log('rootElement, ', rootElement);

    const initialTree = [
        {
            id: 1001,
            name: 'Quản lý Hoạt động CNTT TĐ',
            month_items: [
                {
                    id: 1,
                    name: 'Golive hệ sinh thái SUPPER APP EWH',
                    requests: [
                        {
                            id: 1,
                            code: 'HS.25.10.20.005',
                            name_request: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 2,
                            code: 'HS.25.10.20.003',
                            name_request: 'Mở thầu dự án',
                            type: 'task',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 3,
                            code: 'HS.25.10.20.005',
                            name_request: 'Trình duyệt dự án',
                            type: 'service_desk',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
                {
                    id: 1032,
                    name: 'Triển lãm quân sự',
                    requests: [
                        {
                            id: 195,
                            code: 'HS.25.10.20.005',
                            name_request: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 203,
                            code: 'HS.25.10.20.003',
                            name_request: 'Mở thầu dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 361,
                            code: 'HS.25.10.20.005',
                            name_request: 'Trình duyệt dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
            ],
        },
        {
            id: 101,
            name: 'Quản lý Hoạt động CNTT',
            month_items: [
                {
                    id: 1062,
                    name: 'Golive hệ sinh thái SUPPER APP EWH',
                    requests: [
                        {
                            id: 194,
                            code: 'HS.25.10.20.005',
                            name: 'Triển khai giai đoạn 1 của dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 262,
                            code: 'HS.25.10.20.003',
                            name: 'Mở thầu dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                        {
                            id: 356,
                            code: 'HS.25.10.20.005',
                            name: 'Trình duyệt dự án',
                            type: 'cms',
                            execution_start_date: '2025-09-22',
                            execution_end_date: '2025-09-22',
                        },
                    ],
                },
            ],
        },
    ];

    const initialPool = [
        {
            id: 1111,
            code: 'HS.25.10.20.009',
            name_request: 'Xin chào',
            type: 'cms',
            execution_start_date: '2025-09-22',
            execution_end_date: '2025-09-22',
            kip: '',
            required_outcome: '',
        },
        {
            id: 22222,
            code: 'HS.25.10.20.006',
            name_request: 'Phỏng vấn các vị trí còn thiếu trong dự án Phỏng vấn thay thế',
            type: 'task',
            execution_start_date: '2025-09-22',
            execution_end_date: '2025-09-22',
            kip: '',
            required_outcome: '',
        },
    ];

    const [addWork, setAddWork] = useState(false);

    const [dataTree, setDataTree] = useState(initialTree);
    const [poolRequests, setPoolRequests] = useState(initialPool);
    const [selectedItem, setSelectedItem] = useState(null);
    const [openPopup, setOpenPopup] = useToggle();
    const [sidebarType, setSidebarType] = useState(SIDEBAR_TYPE.HIDE);
    // const [isRightOpen, setIsRightOpen] = useState(componentType !== COMPONENT_TYPE.VIEW_DETAIL);
    const [informationWork, setInformationWork] = useState(null);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Kế hoạch công việc', path: PATH_ROUTE.planConfig },
                { label: 'Xem chi tiết' },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
            dispatch({ type: 'RESET_PLAN' });
        };
    }, [dispatch]);

    const removeFromMonth = (tree, monthId, requestId) => {
        return tree.map((cat) => ({
            ...cat,
            month_items: (cat.month_items || []).map((m) =>
                m.id === monthId
                    ? { ...m, requests: (m.requests || []).filter((r) => r.id !== requestId) }
                    : m
            ),
        }));
    };

    const addToMonth = (tree, monthId, request) => {
        return tree.map((cat) => ({
            ...cat,
            month_items: (cat.month_items || []).map((m) =>
                m.id === monthId
                    ? {
                          ...m,
                          requests: Array.isArray(m.requests)
                              ? m.requests.some((r) => r.id === request.id)
                                  ? m.requests
                                  : [...m.requests, request]
                              : [request],
                      }
                    : m
            ),
        }));
    };

    const handleDropToMonth = (e, targetMonthId) => {
        e.preventDefault();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.request) return;
            const { source, request, monthId: sourceMonthId } = payload;

            if (source === 'pool') {
                setPoolRequests((prev) => prev.filter((r) => r.id !== request.id));
                setDataTree((prev) => addToMonth(prev, targetMonthId, request));

                // Tìm tên mục tiêu tháng từ targetMonthId
                const targetMonth = dataTree
                    .flatMap((cat) => cat.month_items || [])
                    .find((m) => m.id === targetMonthId);

                setSelectedItem({
                    request: request,
                    nameMonthItems: targetMonth?.name || '',
                    monthId: targetMonthId,
                });
                setOpenPopup(true);
            } else if (source === 'month') {
                // Disallow moving between different month_items
                return;
            }
        } catch (err) {
            console.log('drop error', err);
        }
    };

    const handleDropToPool = (e) => {
        e.preventDefault();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.request) return;
            const { source, request, monthId: sourceMonthId } = payload;
            if (source === 'month') {
                // Remove kip và required_outcome khi kéo về pool
                const cleanedRequest = {
                    ...request,
                    kip: '',
                    required_outcome: '',
                };

                setDataTree((prev) => removeFromMonth(prev, sourceMonthId, request.id));
                setPoolRequests((prev) =>
                    prev.some((r) => r.id === request.id) ? prev : [...prev, cleanedRequest]
                );

                // Todo: Call API remove kip và required_outcome
            }
        } catch (err) {
            console.log('drop pool error', err);
        }
    };

    const getHeaderTitle = () => {
        switch (componentType) {
            case COMPONENT_TYPE.CREATE:
                return 'Khai báo kế hoạch công việc';
            case COMPONENT_TYPE.VIEW_TARGET:
                return 'Xem mục tiêu';
            case COMPONENT_TYPE.VIEW_WORK:
                return 'Xem công việc';
            case COMPONENT_TYPE.VIEW_DETAIL:
                return 'Xem chi tiết';
            default:
                return 'Khai báo kế hoạch công việc';
        }
    };

    const getIsDetail = () => {
        return componentType === COMPONENT_TYPE.VIEW_DETAIL;
    };

    const handleSave = (formData) => {
        console.log('Handle save with form data:', formData);
        // TODO: Gửi data lên BE
    };

    // Sang form thêm mới công việc
    const handleAddWork = () => {
        // setAddWork(true);
        setSidebarType(SIDEBAR_TYPE.ADD);
    };

    const handleSaveWork = (formData) => {
        console.log('Save work form data:', formData);
        // TODO: Gửi data lên BE
        // setAddWork(false); // Quay lại ListWork sau khi lưu
        // save thanhf coong thì chuyển sidebarType === SIDEBAR_TYPE.SECOND_FLOOR
    };

    const handleCancelWork = () => {
        setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
        // setAddWork(false); // Quay lại ListWork
    };

    // Toggle month item detail (expand) -> place to call API detail
    const handleToggleMonthItemDetail = (monthItem) => {
        const itemId = monthItem?.id;
        if (!itemId) return;
        const params = {
            login: userInfo?.login,
            params: {
                item_id: itemId,
            },
        };
        dispatch(getObjectiveMonthItemDetail(params));
        console.log('monthItem, ', monthItem);

        // if (componentType === COMPONENT_TYPE.VIEW_TARGET && !isRightOpen) {
        //     setIsRightOpen(true);
        // }
        setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
    };

    const handleGetDetailWork = async (work) => {
        console.log('work, ', work);
        setSidebarType(SIDEBAR_TYPE.THIRD_FLOOR);

        try {
            const payload = {
                login: userInfo?.login,
                id: 685418,
            };
            const res = await apiGetDetailRequestV2(payload);
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                const data = res?.data?.result?.DATA?.DATA;
                console.log('get detail work success', data);
                setInformationWork(data);
                // if (componentType === COMPONENT_TYPE.VIEW_DETAIL && !isRightOpen) {
                //     setIsRightOpen(true);
                // }
            } else {
                toastFail(
                    res?.data?.result?.MESSAGE?.[0] ||
                        t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
                );
            }
        } catch (err) {
            console.log('get detail work error', err);
        }
    };

    return (
        <MainLayout>
            <Box className='wrap-declare-plan'>
                <Header
                    componentType={componentType}
                    title={getHeaderTitle()}
                    isDetail={getIsDetail()}
                    status={rootElement?.state}
                />

                <Box className='wrap-rounded rounded'>
                    <Box
                        className='wrap-drag-drop'
                        style={{
                            gap:
                                componentType === COMPONENT_TYPE.VIEW_DETAIL &&
                                sidebarType === SIDEBAR_TYPE.HIDE
                                    ? 0
                                    : 12,
                        }}
                    >
                        <Mainleft
                            componentType={componentType}
                            id={id}
                            onDropToMonth={handleDropToMonth}
                            isDetail={getIsDetail()}
                            onToggleMonthItemDetail={handleToggleMonthItemDetail}
                            onGetDetailWork={handleGetDetailWork}
                        />

                        <Box
                            className='main-right rounded'
                            style={{
                                width:
                                    componentType === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? '0px'
                                        : '603px',
                                opacity:
                                    componentType === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? 0
                                        : 1,
                                pointerEvents:
                                    componentType === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? 'none'
                                        : 'auto',
                                padding:
                                    componentType === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? '0px'
                                        : '18px 18px 18px 16px',
                            }}
                        >
                            {
                                // Khai báo kế hoạch
                                [
                                    COMPONENT_TYPE.CREATE,
                                    COMPONENT_TYPE.CLONE,
                                    COMPONENT_TYPE.EDIT,
                                ].includes(componentType) &&
                                    (sidebarType === SIDEBAR_TYPE.ADD ? (
                                        <FormAddWork
                                            onSave={handleSaveWork}
                                            onCancel={handleCancelWork}
                                        />
                                    ) : (
                                        <ListWork
                                            requests={poolRequests}
                                            onDropToPool={handleDropToPool}
                                            onAddWork={handleAddWork}
                                        />
                                    ))
                            }

                            {
                                // Xem mục tiêu
                                [COMPONENT_TYPE.VIEW_TARGET, COMPONENT_TYPE.VIEW_DETAIL].includes(
                                    componentType
                                ) &&
                                    sidebarType === SIDEBAR_TYPE.SECOND_FLOOR && (
                                        <ViewTarget
                                            onAddWork={handleAddWork}
                                            dataDetail={objectiveMonthItemDetail}
                                            isReadOnly={isReadOnly}
                                        />
                                    )
                            }

                            {
                                // Xem công việc
                                sidebarType === SIDEBAR_TYPE.THIRD_FLOOR && (
                                    <ViewWork dataDetail={informationWork} />
                                )
                            }
                        </Box>
                    </Box>

                    <FooterCpn />
                </Box>
            </Box>

            <PopupAddInfor
                open={openPopup}
                onClose={setOpenPopup}
                onSave={handleSave}
                selectedItem={selectedItem}
            />
        </MainLayout>
    );
}
