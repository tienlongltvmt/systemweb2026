import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Box, Typography } from "@material-ui/core";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";

// Layout / Components
import MainLayout from "@commons/MainLayout";
import FilterKpi from "./FilterKpi";
import ActionsComponent from "./ActionsComponent";
import CustomizedGroupTable from "@commons/CustomizedGroupTable";
import getChildrenColumns from "./ChildrenColumns";
import CustomizePagination from "@commons/CustomizePagination";
import PopupPlanningPeriod from "./PopupPlanningPeriod";
import CommonDialog from "@newCommon/Dialog";
import useToggle from "@newCommon/useToggle";
import { LoadingHelper } from '@helpers/index';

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

export default function PlanList() {
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    // ===================== STATE LOCAL =====================
    // Bộ lọc tìm kiếm
    const [searchParams, setSearchParams] = useState({
        searchText: "",
        unit: "",
        status: "",
        planning: new Date(), // mặc định: ngày hiện tại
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

    // ===================== STATE REDUX =====================
    const totalDataTable = useSelector((state) => state?.kpiList?.totalData);
    const kpiList = useSelector((state) => state?.kpiList?.kpiList);
    const loading = useSelector((state) => state?.kpiList?.status?.isLoading);

    // ===================== HELPER =====================
    // Chuẩn hóa "planning" -> {year, month}
    const getYearMonthFromPlanning = (planning) => {
        console.log("planning", typeof planning);
        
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
                    department_ids: searchParams.unit?.id ? [searchParams.unit.id] : null,
                    year,
                    month,
                    state_list: searchParams.status?.code ? [String(searchParams.status.code)] : null,
                },
                page,
                limit,
            },
        };

        dispatch(getKpiListAction(req));
    }, [dispatch, userInfo.login, searchParams, page, limit]);

    // ===================== EDIT KPI =====================
    const handleEdit = useCallback(({ year, month, type, id, version, oldVersion, state }) => {
        const req = {
            login: userInfo.login,
            id: id
        };
        const callback = (data) => {
            history.push(
                `${PATH_ROUTE.createAssignConfig}?year=${year}&month=${month}&type=${type}&id=${id}&version=${version}&oldVersion=${data.old_version_id.version}&hook=edit&state=${state}`
            );
        }
        dispatch(getDetailKpiAction(req, callback));

        
    }, [history]);

    // ===================== CLONE KPI =====================
    const handleClone = useCallback(({ year, month, type, id, version, oldVersion, state }) => {
        history.push(
            `${PATH_ROUTE.createAssignConfig}?year=${year}&month=${month}&type=${type}&id=${id}&version=${version}&oldVersion=${oldVersion}&hook=copy&state=${state}`
        );
    }, [history]);

    // ===================== XEM VERSION KPI =====================
    const handleVersion = useCallback((event) => {
        
        history.push(
            `${PATH_ROUTE.createAssignConfig}?year=${event.year}&month=${event.month}&type=${event.assign_target}&id=${event.id}&version=${event.version}&oldVersion=${event.old_version_id.version}&hook=version&state=${event.state}`
        );
    }, [history]);


    const handleClickLink = useCallback((event) => {
        if(!event?.request_id?.id) return;
        history.push(
            history.push(`${PATH_ROUTE.detailRequestNew}/${event?.request_id?.id}`)
        );
    }, [history]);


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

    const handleContinueProcessing = ({ year, month, type }) => {
        setOpenApplyMonth(false);

        const req = {
            login: userInfo.login,
            params: {
                data: {
                    year,
                    month,
                    assign_target: type,
                    department_id: userInfo.department_id,
                },
            },
        };

        // Callback: chuyển route sang màn CreateAssignConfig
        const callback = (data) => {
            history.push(
                `${PATH_ROUTE.createAssignConfig}?year=${year}&month=${month}&type=${data.record.assign_target}&id=${data.record.id}&version=${data.record.version}&hook=add&state=draft`
            );
        };

        dispatch(createAssignmentTableAction(req, callback));
    };

    // ===================== EXPORT / IMPORT =====================
    const handExportExcell = () => {
        console.log("Export excel");
    };

    const handImportExcel = () => {
        console.log("Import excel");
    };

    // ===================== TABLE COLUMNS =====================
    const cols = useMemo(
        () => columns(clickDeleteButton, handleEdit, handleClone, handleVersion, handleClickLink),
        [handleEdit, handleClone, handleVersion, handleClickLink]
    );
    const childrenColumns = useMemo(() => getChildrenColumns(), []);

    // ===================== LIFECYCLE =====================

    // Load lại khi đổi page/limit
    useEffect(() => {
        handleSearch();
    }, [page, limit]); 

    // Breadcrumb
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: "EWH", path: "/home-page" },
                { label: "Bảng giao KPI", path: PATH_ROUTE.kpiBoardManagement },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    // ===================== RENDER =====================
    return (
        <MainLayout showFooter>
        <LoadingHelper openDialog={loading} />
            {/* Bộ lọc tìm kiếm */}
            <FilterKpi 
                handleSearch={handleSearch} 
                searchParams={searchParams} 
                setSearchParams={setSearchParams} 
            />

            {/* Action buttons: thêm, export, import */}
            <ActionsComponent 
                handAddNew={handAddNew} 
                handExportExcell={handExportExcell} 
                handImportExcel={handImportExcel} 
                month={month} 
                year={year}
            />

            {/* Bảng dữ liệu KPI */}
            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={(row) => console.log("row", row)}
                isHasCheckbox={false}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                childrenColumns={childrenColumns}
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
