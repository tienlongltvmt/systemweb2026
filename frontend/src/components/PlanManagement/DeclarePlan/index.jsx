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
import { COMPONENT_TYPE, SIDEBAR_TYPE, WORK_STATUS } from '../constant';
import './index.scss';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useParams } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import {
    getObjectiveMonthItemDetail,
    getWorkListAction,
    treeListPlanAction,
} from '@services/actions/planList';
import { PATH_ROUTE } from '@constants/pathRoute';
import { apiGetDetailRequestV2 } from '@services/apis/work';
import { toastFail } from '@commons/utils';
import { useTranslation } from 'react-i18next';
import { LoadingHelper } from '@helpers/index';
import { useHistory } from 'react-router-dom';

export default function DeclarePlan() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const location = useLocation();
    const history = useHistory();

    const componentType = location?.state?.componentType || COMPONENT_TYPE.VIEW_DETAIL;
    const rootElement = location?.state?.rootElement || 1;
    const isReadOnly = [COMPONENT_TYPE.SUB_MENU, COMPONENT_TYPE.VIEW_DETAIL].includes(
        componentType
    );

    // id lấy từ url
    const { id } = useParams();

    const objectiveMonthItemDetail = useSelector(
        (state) => state?.planList?.objectiveMonthItemDetail
    );
    const detailData = useSelector((state) => state?.planList?.detailData);
    const isLoadingSecondFloor = useSelector(
        (state) => state?.planList?.status?.isLoadingSecondFloor
    );
    const isLoadingWork = useSelector((state) => state?.planList?.status?.isLoadingWork);

    const treeData = useSelector((state) => state?.planList?.treeData);
    const workListStore = useSelector((state) => state?.planList?.workList);

    // workList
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

    const [workList, setWorkList] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [openPopup, setOpenPopup] = useToggle();
    const [sidebarType, setSidebarType] = useState(SIDEBAR_TYPE.HIDE);
    const [informationWork, setInformationWork] = useState(null);

    useEffect(() => {
        getWorkList('');
    }, []);

    useEffect(() => {
        if (workListStore?.length > 0) setWorkList(workListStore);
    }, [workListStore]);

    const getWorkList = (keyword) => {
        console.log('keyword, ', keyword);

        const params = {
            login: userInfo.login,
            params: {
                limit: 20,
                page: 1,
                sort: 'create_date desc',
                filter_conditions: {
                    active_to_noti: true,
                    group_parent: true,
                    status: WORK_STATUS,
                    keyword,
                },
            },
        };
        dispatch(getWorkListAction({ params }));
    };

    useEffect(() => {
        handleGetDataTreeList();
    }, []);

    const handleGetDataTreeList = (val) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    objective_month_main_id: Number(id),
                    keyword: val || '',
                },
            },
        };
        dispatch(treeListPlanAction({ params }));
    };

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
        console.log('drop');

        e.preventDefault();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.request) return;
            const { source, request, monthId: sourceMonthId } = payload;

            if (source === 'pool') {
                setWorkList((prev) => prev.filter((r) => r.id !== request.id));
                // setDataTree((prev) => addToMonth(prev, targetMonthId, request));

                // Tìm tên mục tiêu tháng từ targetMonthId
                const targetMonth = treeData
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
        console.log('Pool');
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

                // setDataTree((prev) => removeFromMonth(prev, sourceMonthId, request.id));
                setWorkList((prev) =>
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

    // Sang form thêm mới công việc
    const handleAddWork = () => {
        // setAddWork(true);
        setSidebarType(SIDEBAR_TYPE.ADD);
        // setOpenPopup(true);

        // sang trình hồ sơ chơi
        history.push({
            pathname: PATH_ROUTE.newCreateProfile,
            state: {
                componentType: COMPONENT_TYPE.CREATE,
                testState: 'khanh',
            },
        });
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
        console.log('objectiveMonthItemDetail, ', objectiveMonthItemDetail);
        setInformationWork(work);
        setSidebarType(SIDEBAR_TYPE.THIRD_FLOOR);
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
                            handleGetDataTreeList={handleGetDataTreeList}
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
                                    COMPONENT_TYPE.VIEW_DETAIL, //dung xong thi xoa di
                                ].includes(componentType) && (
                                    <ListWork
                                        workList={workList}
                                        getWorkList={getWorkList}
                                        onDropToPool={handleDropToPool}
                                        onAddWork={handleAddWork}
                                    />
                                )
                            }

                            {/* {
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
                            } */}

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

            <LoadingHelper openDialog={isLoadingSecondFloor || isLoadingWork} />

            {openPopup && (
                <PopupAddInfor
                    open={openPopup}
                    onClose={setOpenPopup}
                    selectedItem={selectedItem}
                />
            )}
        </MainLayout>
    );
}
