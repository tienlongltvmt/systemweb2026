import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Box, Typography } from "@material-ui/core";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";
import _ from 'lodash';
// Layout / Components
import MainLayout from "@commons/MainLayout";
import FilterKpi from "./FilterKpi";
import ActionsComponent from "./ActionsComponent";
import CustomizedGroupTable from "@commons/CustomizedGroupTable";
// import getChildrenColumns from "./ChildrenColumns";
import CustomizePagination from "@commons/CustomizePagination";
import PopupPlanningPeriod from "./PopupPlanningPeriod";
import CommonDialog from "@newCommon/Dialog";
import useToggle from "@newCommon/useToggle";
import { LoadingHelper } from '@helpers/index';
import { useLocation } from "react-router-dom";

// Assets / Helpers
import { icons } from "@assets/index";
import { getUserInfoAruze } from "@commons/storage";
import * as settingCommonAction from "@services/actions/settingCommon";
import { PATH_ROUTE } from "@constants/pathRoute";
import { 
    getKpiListAction, 
    deleteKpiAction, 
    createAssignmentTableAction,
    getDetailKpiAction
} from "@services/actions/kpiList";
import { columns } from "./Column";

import "./index.scss";
import { UNIT_TYPE } from "../constant";
import { createKpiListDashboard } from "@services/actions/teamLeaderKpiAction";
import { commonApi } from "@services/apis/common";
import { convertDataList } from "@constants/shared";

export default function PlanList() {
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    

    // ===================== STATE LOCAL =====================
    // Bộ lọc tìm kiếm
    const [searchParams, setSearchParams] = useState({
        searchText: "",
        unit: "",
        status: "",
        planning: new Date(), // mặc định: ngày hiện tại
        createDate: [], // ngày tạo (range)
        createUser: [], // người tạo (multi select)
    });

    // Phân trang
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);

    // Modal thêm mới kế hoạch
    const [openApplyMonth, setOpenApplyMonth] = useState(false);

    // Modal xác nhận xóa KPI
    const [openDeleteKpiModal, setOpenDeleteKpiModal] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState("");

    // Table chọn dòng
    const [selected, setSelected] = useState([]);
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);

    // type đơn vị
    const [unitType, setUnitType] = useState('assign-config');
    const [breadcrumbLabel, setBreadcrumbLabel] = useState("Bảng giao KPI cá nhân");
    
    useEffect(() => {
        const arr = location.pathname.split("/").filter(Boolean);
        setUnitType(arr[1] || "assign-config");
    }, [location.pathname]);


    // ===================== STATE REDUX =====================
    const totalDataTable = useSelector((state) => state?.kpiList?.totalData);
    const kpiList = useSelector((state) => state?.kpiList?.kpiList);
    const loading = useSelector((state) => state?.kpiList?.status?.isLoading);
    const isLoadingCreate = useSelector((state) => state?.teamLeader?.status?.isLoadingCreate);

    // ===================== HELPER =====================
    // Chuẩn hóa "planning" -> {year, month}
    const getYearMonthFromPlanning = (planning) => {
        
        if(planning === null || planning === undefined || planning === "") {
            return { year: "", month: "" };
        }
        if (planning instanceof Date && !isNaN(planning)) {
            return { year: planning.getFullYear(), month: planning.getMonth() + 1 };
        }
        const str = String(planning || "").trim();
        if (str.includes("/")) {
            const [m, y] = str.split("/").map((x) => Number(x));
            if (Number.isFinite(m) && Number.isFinite(y)) return { year: y, month: m };
        }
        // fallback: ngày hiện tại
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth() + 1 };
    };

    const { year, month } = getYearMonthFromPlanning(searchParams.planning);
    // ===================== SEARCH LIST =====================
    const handleSearch = useCallback(() => {
        const { year, month } = getYearMonthFromPlanning(searchParams.planning);

        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || "",
                    department_ids: (searchParams.unit?.id && unitType !='assign-config') ? [searchParams.unit.id] : null,
                    year: unitType === UNIT_TYPE.DEPARTMENT_HEAD ? null : year,
                    month: unitType === UNIT_TYPE.DEPARTMENT_HEAD ? null : month,
                    state_list: searchParams.status?.code ? [String(searchParams.status.code)] : null,
                    // Thêm filter nâng cao
                    create_uid: Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0
                        ? searchParams.createUser.map(user => user.id)
                        : null,
                    from_date: searchParams.createDate && searchParams.createDate.length > 0 && searchParams.createDate[0]
                        ? searchParams.createDate[0].format('YYYY-MM-DD')
                        : null,
                    to_date: searchParams.createDate && searchParams.createDate.length > 1 && searchParams.createDate[1]
                        ? searchParams.createDate[1].format('YYYY-MM-DD')
                        : null,
                },
                page,
                limit,
            },
        };
        if(unitType === UNIT_TYPE.DEPARTMENT_HEAD){
            req.params.filter_conditions.assign_target = 'division';
        }
        if(unitType === UNIT_TYPE.TEAM_LEAD){
            req.params.filter_conditions.assign_target = 'department';
        }

        dispatch(getKpiListAction(req, unitType));
    }, [dispatch, userInfo.login, searchParams, page, limit, unitType]);

    // ===================== EDIT KPI =====================
    
    const handleEdit = useCallback(({ year, month, id, unit, state, version, oldVersion }) => {
        switch (unitType) {
            case 'assign-config':
                history.push(
                    `${PATH_ROUTE.createPersonalKPI}?year=${year}&month=${month}&type=${unitType}&id=${id}&hook=edit&state=${state}`
                );
                break;

            case UNIT_TYPE.TEAM_LEAD:
                history.push(
                    `${PATH_ROUTE.createTeamLeadKPI}?year=${year}&month=${month}&type=${unitType}&id=${id}&version=${version}&oldVersion=${oldVersion}&hook=edit&state=${state}&unit=${unit}`
                );
                break;
            case UNIT_TYPE.DEPARTMENT_HEAD:
                history.push(
                    `${PATH_ROUTE.createDepartmentHeadKPI}?year=${year}&month=${month}&type=${unitType}&id=${id}&version=${version}&oldVersion=${oldVersion}&hook=edit&state=${state}&unit=${unit}`
                );
                break;
            default:
                break;
        }
    }, [history, unitType]);

    // ===================== CLONE KPI =====================
    const handleClone = useCallback(({ year, month, type, id, version, oldVersion, state, unit }) => {
        if(unitType === UNIT_TYPE.TEAM_LEAD){
            history.push(
                `${PATH_ROUTE.createTeamLeadKPI}?year=${year}&month=${month}&type=${type}&id=${id}&version=${version}&oldVersion=${oldVersion}&hook=copy&state=${state}`
            );
            return;
        }
        if(unitType === UNIT_TYPE.DEPARTMENT_HEAD){
            history.push(
                `${PATH_ROUTE.createDepartmentHeadKPI}?year=${year}&month=${month}&type=${type}&id=${id}&version=${version}&oldVersion=${oldVersion}&hook=copy&state=${state}&unit=${unit}`
            );
            return;
        }
        history.push(
            `${PATH_ROUTE.createPersonalKPI}?year=${year}&month=${month}&type=${type}&id=${id}&version=${version}&oldVersion=${oldVersion}&hook=copy&state=${state}`
        );
    }, [history, unitType]);

    // ===================== XEM VERSION KPI =====================
    const handleVersion = useCallback((event) => {
        if(unitType === UNIT_TYPE.TEAM_LEAD){
            history.push(
                `${PATH_ROUTE.createTeamLeadKPI}?year=${event.year}&month=${event.month}&type=${event.assign_target}&id=${event.id}&version=${event.version}&oldVersion=${event.old_version_id.version}&hook=version&state=${event.state}&unit=${event?.department_id?.name}`
            );
            return;
        }
        if(unitType === UNIT_TYPE.DEPARTMENT_HEAD){
            history.push(
                `${PATH_ROUTE.createDepartmentHeadKPI}?year=${event.year}&month=${event.month}&type=${event.assign_target}&id=${event.id}&version=${event.version}&oldVersion=${event.old_version_id.version}&hook=detail&state=${event.state}`
            );
            return;
        }
        history.push(
            `${PATH_ROUTE.createPersonalKPI}?year=${event.year}&month=${event.month}&type=${unitType}&id=${event.id}&hook=detail&state=${event.state}`
        );
    }, [unitType]);


    const handleClickLink = useCallback((event) => {
        if(!event?.request_id?.id) return;
        history.push(
            history.push(`${PATH_ROUTE.detailRequestNew}/${event?.request_id?.id}`)
        );
    }, [unitType]);


    // ===================== DELETE KPI =====================
    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteKpiModal();
    };

    const handleConfirmDeleteKpi = () => {
        const params = {
            login: userInfo.login,
            params: { assign_id: itemIdToDelete },
        };

        const callback = () => {
            handleSearch();
            setOpenDeleteKpiModal();
        };

        dispatch(deleteKpiAction({ params, callback }));
    };

    // ===================== ADD NEW KPI =====================
    const handAddNew = () => setOpenApplyMonth(true);
    const handleClosePopup = () => setOpenApplyMonth(false);

    const handleContinueProcessing = _.throttle(({ year, month }) => {
        setOpenApplyMonth(false);
        switch (unitType) {
            case 'assign-config':
                history.push(
                    `${PATH_ROUTE.createPersonalKPI}?year=${year}&month=${month}&type=${unitType}&hook=add&state=draft`
                );
                break;
            case UNIT_TYPE.DEPARTMENT_HEAD:
                history.push(
                    `${PATH_ROUTE.createDepartmentHeadKPI}?year=${year}&month=${month}&type=${unitType}&hook=add&state=draft`
                );
                break;

            case UNIT_TYPE.TEAM_LEAD: {
                    const params = {
                        login: userInfo.login,
                        params:{
                            data: {
                                year,
                                month,
                                department_id: userInfo?.department_id,
                            }
                        },
                    };
                    const callback = (data)=>{
                        history.push(`${PATH_ROUTE.createTeamLeadKPI}?year=${year}&month=${month}&id=${data?.id}&type=${unitType}&version=${data?.version}&hook=add&state=draft&unit=${data?.department_id?.name}`);
                    };
                    dispatch(createKpiListDashboard({params, callback}));
                    
                    break;
                }
            default:
                break;
        }
        
    }, 2000);

    // ===================== EXPORT / IMPORT =====================
    const handExportExcell = () => {
        console.log("Export excel");
    };

    const handImportExcel = () => {
        console.log("Import excel");
    };

    // ===================== TABLE COLUMNS =====================
    const cols = useMemo(
        () => columns(clickDeleteButton, handleEdit, handleClone, handleVersion, handleClickLink, unitType),
        [handleEdit, handleClone, handleVersion, handleClickLink, unitType]
    );
    // const childrenColumns = useMemo(() => getChildrenColumns(), []);

    // ===================== LIFECYCLE =====================

    // Load lại khi đổi page/limit
    useEffect(() => {
        if(canSearchWithUnit){
            handleSearch();
        }
    }, [page, limit, unitType, canSearchWithUnit]);

    useEffect(()=>{
        if(userInfo?.department_name){
            const payload = {
                data: {
                    login: userInfo.login,
                    params: {
                        filter_conditions: {
                            keyword: userInfo?.department_name,
                        },
                    },
                    limit: 20,
                    page: 1,
                },
                key: 'hr.department',
                method: 'get_contact_department_list',
            };
            commonApi(payload)
                .then((res) => {
                    const { data = {} } = res;
                    const { result = {} } = data;
                    const { DATA } = result;
                    if (res.status === 200 && result.RESULT === 'SUCCESS') {
                        if(Array.isArray(DATA?.records) && DATA?.records?.length > 0 ){
                            const newData = convertDataList(DATA?.records);
                            setSearchParams({
                                ...searchParams,
                                unit: Array.isArray(newData) && newData?.length > 0 ? newData[0] : {},
                            });
                            setCanSearchWithUnit(true);
                        }
                    }
                });
            return;
        }
    },[userInfo?.department_name]);

    // Breadcrumb
    useEffect(() => {
        let label = "Bảng giao KPI cá nhân";
        let breadcrumbPath = PATH_ROUTE.kpiBoardManagement;
        
        if (unitType === 'assign-department-config') {
            label = "Bảng giao KPI đơn vị";
            breadcrumbPath = PATH_ROUTE.kpiBoardTeamLead;
        } else if (unitType === 'assign-department-head-config') {
            label = "Bảng giao KPI khối";
            breadcrumbPath = PATH_ROUTE.kpiBoardDepartmentHead;
        }

        setBreadcrumbLabel(label);

        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: "EWH", path: "/home-page" },
                { label: label, path: breadcrumbPath },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch, unitType]);

    // ===================== RENDER =====================
    return (
        <MainLayout showFooter>
        <LoadingHelper openDialog={loading || isLoadingCreate} />
            {/* Bộ lọc tìm kiếm */}
            <FilterKpi 
                handleSearch={handleSearch} 
                searchParams={searchParams} 
                setSearchParams={setSearchParams}
                unitType={unitType}
            />

            {/* Action buttons: thêm, export, import */}
            <ActionsComponent 
                handAddNew={handAddNew} 
                handExportExcell={handExportExcell} 
                handImportExcel={handImportExcel} 
                month={month} 
                year={year}
                breadcrumbLabel={breadcrumbLabel}
            />

            {/* Bảng dữ liệu KPI */}
            <CustomizedGroupTable
                defaultCollapse
                hideExpandIcon={true}
                handleClickRow={(row) => console.log("row", row)}
                isHasCheckbox={false}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                // childrenColumns={childrenColumns}
                dataSource={kpiList}
                checkboxHeaderAlign="center"
                checkboxCellAlign="center"
                checkboxHeaderWidth="56px"
                checkboxCellWidth="56px"
                checkboxHeaderStyle={{ padding: 0 }}
                checkboxCellStyle={{ padding: 0 }}
                styleScrollX={{
                    overflowX: "auto",
                    overflowY: "auto",
                    xl: { overflowX: "hidden" },
                }}
                loading={loading}
            />

            {/* Pagination */}
            <CustomizePagination 
                limit={limit} 
                setLimit={setLimit} 
                setPage={setPage} 
                page={page} 
                total={totalDataTable} 
            />

            {/* Popup chọn tháng để tạo bảng KPI */}
            <PopupPlanningPeriod 
                open={openApplyMonth} 
                onClose={handleClosePopup} 
                onContinue={handleContinueProcessing}
                unitType={unitType}
            />

            {/* Modal xác nhận xóa KPI */}
            <CommonDialog
                open={openDeleteKpiModal}
                onClose={setOpenDeleteKpiModal}
                nameDialog=""
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth="xs"
                paddingTitle="16px 16px 0 16px"
                contentPadding="0"
                actionsPadding="0 24px 20px 24px"
                titleStyle={{ margin: "20px 0 10px 0" }}
                primaryButton={{
                    text: "Xoá",
                    variant: "contained",
                    onClick: handleConfirmDeleteKpi,
                    width: "128px",
                }}
                secondaryButton={{
                    text: "Không",
                    variant: "outlined",
                    onClick: setOpenDeleteKpiModal,
                    width: "128px",
                }}
            >
                <Box style={{ textAlign: "center" }}>
                    <Typography
                        style={{
                            color: "#151515",
                            fontSize: "16px",
                            fontWeight: 400,
                            marginBottom: "16px",
                        }}
                    >
                        Bạn có muốn xóa mục tiêu này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
