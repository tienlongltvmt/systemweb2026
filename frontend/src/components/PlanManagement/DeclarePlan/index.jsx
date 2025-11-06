import React, { useEffect, useRef, useState } from 'react';
import { Box } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Mainleft from './Mainleft';
import ListWork from './ListWork';
import FooterCpn from './Footer';
import PopupAddInfor from './PopupAddInfor';
import ViewTarget from './ViewTarget';
import ViewWork from './ViewWork';
import { useLocation } from 'react-router-dom';
import { COMPONENT_TYPE, PAGE_ROOT, SIDEBAR_TYPE } from '../constant';
import './index.scss';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useParams } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import {
    getDetailAfterAddAction,
    getDetailPlanAction,
    getObjectiveMonthItemDetail,
    getWorkListAction,
    treeListPlanAction,
} from '@services/actions/planList';
import { PATH_ROUTE } from '@constants/pathRoute';
import { LoadingHelper } from '@helpers/index';
import { useHistory } from 'react-router-dom';
import GanttChart from './GanttTimeline/GanttChart';
import TimelineContainer from './Calendar';

export default function DeclarePlan() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const history = useHistory();
    const DEFAULT_COMPONENT_TYPE = COMPONENT_TYPE.VIEW_DETAIL;

    const componentType = location?.state?.componentType || DEFAULT_COMPONENT_TYPE;
    const [componentTypeNew, setComponentTypeNew] = useState(componentType || DEFAULT_COMPONENT_TYPE);
    const pageRoot = location?.state?.pageRoot || '';
    const monthItemId = location?.state?.monthItemId || '';
    const isReadOnly = [COMPONENT_TYPE.SUB_MENU, COMPONENT_TYPE.VIEW_DETAIL].includes(
        componentTypeNew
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
    const isLoadingDetail = useSelector((state) => state?.planList?.status?.isLoadingDetail);
    const isLoadingWork = useSelector((state) => state?.planList?.status?.isLoadingWork);
    const isLoadingAfterAddWork = useSelector(
        (state) => state?.planList?.status?.isLoadingAfterAddWork
    );
    const treeData = useSelector((state) => state?.planList?.treeData);
    const [selectedItem, setSelectedItem] = useState(null);
    const [openPopup, setOpenPopup] = useToggle();
    const [sidebarType, setSidebarType] = useState(SIDEBAR_TYPE.HIDE);
    const [informationWork, setInformationWork] = useState(null);
    const [selectedMonthItemId, setSelectedMonthItemId] = useState(null);
    const refDetailData = useRef();

    useEffect(() => {
        if (
            [COMPONENT_TYPE.CREATE, COMPONENT_TYPE.CLONE, COMPONENT_TYPE.EDIT].includes(
                componentTypeNew
            ) &&
            pageRoot === PAGE_ROOT.PLAN
        ) {
            const params = {
                login: userInfo.login,
                id,
            };
            dispatch(getDetailAfterAddAction({ params }));
            setSelectedMonthItemId(monthItemId);
            setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);

            //get detail after add work
            dispatch(getDetailPlanAction({ params }));
        }
    }, [pageRoot]);

    useEffect( () => {
        // khi vao detail, auto select muc tieu thang dau tien
        if(componentType === COMPONENT_TYPE.VIEW_DETAIL && treeData?.length > 0) {
            if(treeData[0]?.month_items?.length > 0){
                setSelectedMonthItemId(treeData[0]?.month_items[0]?.id);
                setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
            }
        }
    }, [treeData]);

    useEffect(() => {
        if (
            [COMPONENT_TYPE.CLONE, COMPONENT_TYPE.EDIT, COMPONENT_TYPE.CREATE].includes(
                componentTypeNew
            )
        ) {
            setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
        }

        const params = {
            login: userInfo.login,
            id,
        };
        dispatch(getDetailPlanAction({ params }));

    }, []);

    useEffect(() => {
        if(detailData?.id){
           refDetailData.current = detailData;
        }
        if(detailData?.objective_month_main_id?.id){
            handleGetDataTreeList();
        }
        if(detailData?.department_id?.id){
            getWorkList('');
        }
        if(componentTypeNew === COMPONENT_TYPE.EDIT){
            setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR)
        }
    }, [detailData, componentTypeNew]);

    
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Kế hoạch công việc', path: PATH_ROUTE.planConfig },
                { label: isReadOnly ? 'Xem chi tiết' : 'Khai báo' },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
            dispatch({ type: 'RESET_PLAN' });
        };
    }, [isReadOnly]);

    const getWorkList = (keyword) => {
        const params = {
            login: userInfo.login,
            params: {
                limit: 20,
                page: 1,
                sort: 'create_date desc',
                filter_conditions: {
                    assign_department_ids: [Number(refDetailData.current?.department_id?.id || detailData?.department_id?.id)],
                    keyword,
                },
            },
        };
        dispatch(getWorkListAction({ params }));
    };

    const handleGetDataTreeList = (val) => {
        const params = {
            login: userInfo.login,
            id: Number(id),
            params: {
                filter_conditions: {
                    objective_month_main_id: refDetailData.current?.objective_month_main_id?.id || detailData?.objective_month_main_id?.id,
                    keyword: val || '',
                },
            },
        };
        dispatch(treeListPlanAction({ params }));
    };


    const handleDropToMonth = (e, targetMonthId) => {
        e.preventDefault();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.request) return;
            const { source, request, monthId: sourceMonthId } = payload;

            if (source === 'pool') {
                // setWorkList((prev) => prev.filter((r) => r.id !== request.id));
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

    const handleToggleMonthItemDetail = (monthItem) => {
        const itemId = monthItem?.id;
        const params = {
            login: userInfo?.login,
            id: Number(id),
            params: {
                item_id: itemId,
            },
        };
        dispatch(getObjectiveMonthItemDetail(params));

        setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
    };

    const handleGetDetailWork = async (work) => {
        setInformationWork(work);
        setSidebarType(SIDEBAR_TYPE.THIRD_FLOOR);
    };

    const handleEdit = () => {
        setComponentTypeNew(COMPONENT_TYPE.EDIT);
    }

    return (
        <MainLayout>
            <Box className='wrap-declare-plan'>
                <Header
                    pageRoot={pageRoot}
                    componentType={componentTypeNew}
                    isReadOnly={isReadOnly}
                />

                <Box className='wrap-rounded rounded'>
                    {/* <GanttChart /> */}
                    <GanttChart />
                    {/* <Box
                        className='wrap-drag-drop'
                        style={{
                            gap:
                            componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
                                sidebarType === SIDEBAR_TYPE.HIDE
                                    ? 0
                                    : 12,
                        }}
                    > */}

                        {/* <GanttChart /> */}
                        {/* <TimelineContainer /> */}

                        {/* <Mainleft
                            componentType={componentTypeNew}
                            isReadOnly={isReadOnly}
                            selectedMonthItemId={selectedMonthItemId}
                            setSelectedMonthItemId={setSelectedMonthItemId}
                            id={id}
                            handleGetDataTreeList={handleGetDataTreeList}
                            onDropToMonth={handleDropToMonth}
                            onToggleMonthItemDetail={handleToggleMonthItemDetail}
                            onGetDetailWork={handleGetDetailWork}
                        />

                        <Box
                            className='main-right rounded'
                            style={{
                                width:
                                componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? '0px'
                                        : '603px',
                                opacity:
                                componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? 0
                                        : 1,
                                pointerEvents:
                                componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? 'none'
                                        : 'auto',
                                padding:
                                componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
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
                                ].includes(componentTypeNew) &&
                                    sidebarType === SIDEBAR_TYPE.SECOND_FLOOR && (
                                        <ListWork
                                            getWorkList={getWorkList}
                                            componentType={componentTypeNew}
                                            id={id}
                                            isReadOnly={isReadOnly}
                                        />
                                    )
                            }

                            {
                                // Xem mục tiêu
                                [COMPONENT_TYPE.VIEW_TARGET, COMPONENT_TYPE.VIEW_DETAIL].includes(
                                    componentTypeNew
                                ) &&
                                    sidebarType === SIDEBAR_TYPE.SECOND_FLOOR && (
                                        <ViewTarget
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
                        </Box> */}
                    {/* </Box> */}

                    <FooterCpn 
                        componentType={componentTypeNew} 
                        isReadOnly={isReadOnly}
                        handleEdit={handleEdit}
                        id={id}
                    />
                </Box>
            </Box>

            <LoadingHelper
                openDialog={isLoadingSecondFloor || isLoadingWork || isLoadingAfterAddWork || isLoadingDetail}
            />

            {openPopup && (
                <PopupAddInfor
                    open={openPopup}
                    onClose={setOpenPopup}
                    id={id}
                    selectedItem={selectedItem}
                    handleGetDataTreeList={handleGetDataTreeList}
                />
            )}
        </MainLayout>
    );
}
