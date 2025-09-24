import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Box, Typography } from "@material-ui/core";
import MainLayout from "@commons/MainLayout";
import FilterPlan from "./FilterPlan";
import ActionsComponent from "./ActionsComponent";
import CustomizedGroupTable from "@commons/CustomizedGroupTable";
import { columns } from "./Column";
import getChildrenColumns from "./ChildrenColumns";
import CustomizePagination from "@commons/CustomizePagination";
import { useDispatch, useSelector } from "react-redux";
import * as settingCommonAction from "@services/actions/settingCommon";
import { PATH_ROUTE } from "@constants/pathRoute";
import { getPlanListAction, deletePlanAction } from "@services/actions/planList";
import PopupPlanningPeriod from "./PopupPlanningPeriod";
import { getUserInfoAruze } from "@commons/storage";
import CommonDialog from "@newCommon/Dialog";
import useToggle from "@newCommon/useToggle";
import { icons } from "@assets/index";

import "./index.scss";

export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    // -------- Filter --------
    const [searchParams, setSearchParams] = useState({
        searchText: "",
        unit: "",
        status: "",
        planning: new Date(), // Date hiện tại
    });

    // -------- Paging --------
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);

    // -------- Store selects --------
    const totalDataTable = useSelector((state) => state?.planList?.totalData);
    const planList = useSelector((state) => state?.planList?.planList);
    const loading = useSelector((state) => state?.planList?.status?.loading);

    // -------- Helpers --------
    // planning có thể là Date hoặc chuỗi 'MM/YYYY' -> chuẩn hóa {year, month}
    const getYearMonthFromPlanning = (planning) => {
        if (planning instanceof Date && !isNaN(planning)) {
            return { year: planning.getFullYear(), month: planning.getMonth() + 1 };
        }
        const str = String(planning || "").trim();
        if (str.includes("/")) {
            const [m, y] = str.split("/").map((x) => Number(x));
            if (Number.isFinite(m) && Number.isFinite(y)) return { year: y, month: m };
        }
        const now = new Date();
        return { year: now.getFullYear(), month: now.getMonth() + 1 };
    };

    // -------- Search --------
    const handleSearch = useCallback(() => {
        const { year, month } = getYearMonthFromPlanning(searchParams.planning);

        // KHÔNG để login ở cấp 1 → tránh lỗi unexpected keyword 'login'
        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || "",
                    department_ids: searchParams?.unit?.id ? [searchParams.unit.id] : null,
                    year,
                    month,
                    state_list: searchParams?.status?.code ? [String(searchParams.status.code)] : null,
                },
                page,
                limit,
            },
        };

        // Saga planList đang expect action.payload.params
        dispatch(getPlanListAction(req));
    }, [dispatch, searchParams, page, limit]);

    // Cột chính: truyền callback đã memo
    // const cols = useMemo(() => columns(handleSearch), [handleSearch]);

    // Cột con: không có deps động
    const childrenColumns = useMemo(() => getChildrenColumns(), []);

    const [selected, setSelected] = useState([]);

    const [openDeletePlanModal, setOpenDeletePlanModal] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState("");

    const handleConfirmDeletePlan = () => {
        const params = {
            login: userInfo.login,
            params: {
                plan_id: itemIdToDelete,
            },
        };

        const callback = () => {
            handleSearch();
            setOpenDeletePlanModal();
        };
        dispatch(deletePlanAction({ params, callback }));
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeletePlanModal();
    };

    const cols = React.useMemo(() => columns(clickDeleteButton), []);

    // Handle click row
    const handleClickRow = (row) => {
        console.log("row", row);
    };

    // -------- Actions (add / export / import) --------
    const [openApplyMonth, setOpenApplyMonth] = useState(false);
    const handAddNew = () => setOpenApplyMonth(true);
    const handleClosePopup = () => setOpenApplyMonth(false);
    const handleContinueProcessing = ({ year, month }) => {
        console.log("Selected:", { year, month });
        setOpenApplyMonth(false);
    };

    const handExportExcell = () => {
        console.log("Export");
    };

    const handImportExcel = () => {
        console.log("Import excel");
    };

    // -------- Initial load --------
    useEffect(() => {
        handleSearch();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // mount

    // Tải lại khi đổi trang / limit
    useEffect(() => {
        handleSearch();
    }, [page, limit, handleSearch]);

    // -------- Breadcrumb --------
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: "EWH", path: "/home-page" },
                { label: "Kế hoạch công việc", path: PATH_ROUTE.planConfig },
            ]),
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    return (
        <MainLayout showFooter>
            <FilterPlan handleSearch={handleSearch} searchParams={searchParams} setSearchParams={setSearchParams} />

            <ActionsComponent handAddNew={handAddNew} handExportExcell={handExportExcell} handImportExcel={handImportExcel} />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                isHasCheckbox={false}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                childrenColumns={childrenColumns}
                dataSource={planList}
                checkboxHeaderAlign="center"
                checkboxCellAlign="center"
                checkboxHeaderWidth="56px"
                checkboxCellWidth="56px"
                checkboxHeaderStyle={{ padding: 0 }}
                checkboxCellStyle={{ padding: 0 }}
                height={420}
                styleScrollX={{
                    overflowX: "auto",
                    overflowY: "auto",
                    xl: { overflowX: "hidden" },
                }}
                loading={loading}
            />

            <CustomizePagination limit={limit} setLimit={setLimit} setPage={setPage} page={page} total={totalDataTable} />

            <PopupPlanningPeriod open={openApplyMonth} onClose={handleClosePopup} onContinue={handleContinueProcessing} />
            <CommonDialog
                open={openDeletePlanModal}
                onClose={setOpenDeletePlanModal}
                nameDialog=""
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth="xs"
                paddingTitle="16px 16px 0 16px"
                contentPadding="0"
                actionsPadding="0 24px 20px 24px"
                titleStyle={{
                    margin: "20px 0 10px 0",
                }}
                primaryButton={{
                    text: "Xoá",
                    variant: "contained",
                    onClick: handleConfirmDeletePlan,
                    width: "128px",
                }}
                secondaryButton={{
                    text: "Không",
                    variant: "outlined",
                    onClick: setOpenDeletePlanModal,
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
