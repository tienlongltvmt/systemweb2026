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
import { getUserInfoAruze , getUserProfileLogin } from "@commons/storage";
import { toastFail } from "@commons/utils";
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
import { convertDataList } from "@constants/shared";
import PopupSelectYear from "./PopupSelectYear";
import PopupConfirm3 from "./PopupConfirm3";
import PopupConfirm1 from "./PopupConfirm1";

// api
import { checkCreateKpiAssignApi } from "@services/apis/kpiListApi";

import { COMPONENT_TYPE } from '@constants/options';

export default function KpiList() {
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(false);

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

    // Popup chọn thông tin khai báo
    const [openPopupSelectYear, setPopupSelectYear] = useState(false);

    // Popup xác nhận đơn vị cấp dưới chưa khai báo
    const [openConfirm3, setOpenConfirm3] = useToggle(false);
    const [subordinateUnitsData, setSubordinateUnitsData] = useState(null);
    // Popup xác nhận đã tồn tại bản nháp (case 1)
    const [openConfirm1, setOpenConfirm1] = useToggle(false);
    const [existingDraftId, setExistingDraftId] = useState(null);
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
    const handleSearch = useCallback((params) => {
        // Sử dụng params truyền vào hoặc lấy từ state hiện tại
        const currentParams = params || searchParams;
        const { year, month } = getYearMonthFromPlanning(currentParams.planning);

        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: currentParams.searchText || "",
                    department_ids: (currentParams.unit?.id && unitType !='assign-config') ? [currentParams.unit.id] : null,
                    year: unitType === UNIT_TYPE.DEPARTMENT_HEAD ? null : year,
                    month: unitType === UNIT_TYPE.DEPARTMENT_HEAD ? null : month,
                    state_list: currentParams.status?.code ? [String(currentParams.status.code)] : null,
                    // Thêm filter nâng cao
                    create_uid: Array.isArray(currentParams.createUser) && currentParams.createUser.length > 0
                        ? currentParams.createUser.map(user => user.id)
                        : null,
                    from_date: currentParams.createDate && currentParams.createDate.length > 0 && currentParams.createDate[0]
                        ? currentParams.createDate[0].format('YYYY-MM-DD')
                        : null,
                    to_date: currentParams.createDate && currentParams.createDate.length > 1 && currentParams.createDate[1]
                        ? currentParams.createDate[1].format('YYYY-MM-DD')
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
    const handAddNew = () => setPopupSelectYear(true);
    const handleClosePopup = () => setPopupSelectYear(false);

    // Xử lý khi người dùng chọn "Tiếp tục sửa" ở PopupConfirm1
    const handleEditExistingDraft = useCallback(() => {
        setOpenConfirm1(false);
        if (!existingDraftId) return;
        history.push({
            pathname: `${PATH_ROUTE.createKPI}/${existingDraftId}`,
            componentType: COMPONENT_TYPE.EDIT
        });
    }, [existingDraftId, history, setOpenConfirm1]);

    /* Hàm xử lý data từ PopupSelectYear */
    const handleSubmitSelectYear = useCallback(async (data) => {
        console.log('handleSubmitSelectYear', data);
        setIsLoading(true);
        try {
            const departmentId = data.unit.data.id;
            const monthlyPeriodId = data.planning_period.data.id;

            const response = await checkCreateKpiAssignApi({
                login: userInfo.login,
                params: {
                    department_id: Number(data.unit.data.id),
                    monthly_period_id: Number(data.planning_period.data.id),
                },
            });
            const apiData = response?.data?.result?.DATA;
            console.log('apiData', apiData);
            
            if (!apiData) {
                toastFail('Có lỗi xảy ra khi kiểm tra bảng giao');
                setIsLoading(false);
                return;
            }

            if (apiData.case === 1) {
                // Đã tồn tại bảng giao ở trạng thái nháp → Mở PopupConfirm1
                // Lưu id bản nháp để điều hướng
                setExistingDraftId(apiData?.record_id?.id || null);
                setOpenConfirm1();
                setIsLoading(false);
                return;
            }

            // Case 3: Đơn vị cấp dưới chưa khai báo/chưa duyệt → Mở PopupConfirm3
            if (apiData.case === 3 && apiData.case_type === 'error') {
                const childSummary = apiData?.child_department_assign_summary || {};

                // Parse data từ API - chưa khai báo
                const unitsNotDeclared = (childSummary.no_assign || []).map(item => ({
                    name: item?.department?.name || ''
                }));

                // Parse data từ API - đã khai báo (giữ nguyên assign_state)
                const unitsDeclared = (childSummary.has_assign || []).map(item => ({
                    name: item?.department?.name || '',
                    status: item?.assign_state || ''
                }));

                setSubordinateUnitsData({
                    unitsNotDeclared: unitsNotDeclared,
                    unitsDeclared: unitsDeclared
                });
                setOpenConfirm3();
                setIsLoading(false);
                return;
            }

            // Case 3: Tạo mới với data từ API → Navigate đến trang tạo KPI
            if (apiData.case === 3 && apiData.case_type === 'create') {
                const objectivesData = apiData?.objectives_data || [];
                const relatedAssignIds = apiData?.related_assign_ids || [];
                const objectiveMonthMainId = apiData?.objective_month_main_id;
                

                // Lấy sequence từ planning_period và year từ term để format thành mm/yyyy
                const planningPeriodSequence = data?.planning_period?.data?.sequence;
                const termYear = data?.term?.data?.year;
                let planningPeriodFormatted = '';
                if (planningPeriodSequence && termYear) {
                    // Format: mm/yyyy (ví dụ: 11/2025)
                    planningPeriodFormatted = `${String(planningPeriodSequence).padStart(2, '0')}/${termYear}`;
                }

                history.push({
                    pathname: PATH_ROUTE.createKPI,
                    state: {
                        objectives_data: objectivesData,
                        related_assign_ids: relatedAssignIds,
                        objective_month_main_id: objectiveMonthMainId,
                        planning_period: planningPeriodFormatted,
                        departmentId,
                        monthlyPeriodId,
                        componentType: COMPONENT_TYPE.CREATE
                    }
                });

                setIsLoading(false);
                setPopupSelectYear(false);
                return;
            }
        } catch (error) {
            console.error('Error checking existing kpi assign month:', error);
            setIsLoading(false);
        }
    }, [userInfo.login, toastFail, setOpenConfirm3, history, setPopupSelectYear]);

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
                if(userInfo?.department_id){
                    const newData = convertDataList([{id: userInfo?.department_id, code: userProfile?.department_code, name: userProfile?.department_name}]);
                    setSearchParams({
                        ...searchParams,
                        unit: Array.isArray(newData) && newData?.length > 0 ? newData[0] : {},
                    });
                    setCanSearchWithUnit(true);
                }
    },[userInfo?.department_id, userProfile?.department_code]);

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
            <LoadingHelper openDialog={loading || isLoadingCreate || isLoading} />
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

            <PopupSelectYear
                open={openPopupSelectYear} 
                onClose={handleClosePopup}
                onSubmit={handleSubmitSelectYear}
            />

            <PopupConfirm3
                open={openConfirm3}
                onClose={setOpenConfirm3}
                unitsNotDeclared={subordinateUnitsData?.unitsNotDeclared}
                unitsDeclared={subordinateUnitsData?.unitsDeclared}
            />
            <PopupConfirm1
                open={openConfirm1}
                onClose={setOpenConfirm1}
                onEdit={handleEditExistingDraft}
            />

            {/* Popup chọn tháng để tạo bảng KPI */}
            {/* <PopupPlanningPeriod 
                open={openApplyMonth} 
                onClose={handleClosePopup} 
                onContinue={handleContinueProcessing}
                unitType={unitType}
            /> */}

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
