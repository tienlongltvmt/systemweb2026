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
import { toastFail, toastSuccess } from "@commons/utils";
import * as settingCommonAction from "@services/actions/settingCommon";
import { PATH_ROUTE } from "@constants/pathRoute";
import { 
    getKpiListAction, 
    deleteKpiAction, 
    createAssignmentTableAction,
    getDetailKpiAction
} from "@services/actions/kpiList";
import { deleteAssignApi } from "@services/apis/kpiListApi";
import { columns } from "./Column";
import getDetailRequestIdFromChildren from "@helpers/getDetailRequestIdFromChildren";

import "./index.scss";
import { UNIT_TYPE } from "../constant";
import { createKpiListDashboard } from "@services/actions/teamLeaderKpiAction";
import { convertDataList } from "@constants/shared";
import PopupSelectYear from "./PopupSelectYear";
import PopupConfirm3 from "./PopupConfirm3";
import PopupConfirm1 from "./PopupConfirm1";
import PopupConfirm2 from "./PopupConfirm2";

// api
import { checkCreateKpiAssignApi, createNewVersionApi } from "@services/apis/kpiListApi";
import * as kpiListAction from '@services/actions/kpiList';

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
        term: null, // Kỳ năm
        plan: null, // Kỳ kế hoạch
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

    // Popup xác nhận đã tồn tại (case 2)
    const [openConfirm2, setOpenConfirm2] = useToggle(false);
    const [yearlyPeriodIdCase2, setYearlyPeriodIdCase2] = useState(null);
    const [departmentNameCase2, setDepartmentNameCase2] = useState(null);
    const [versionCase2, setVersionCase2] = useState(null);
    const [currentIdCase2, setCurrentIdCase2] = useState(null);
    const [codeCase2, setCodeCase2] = useState(null);
    const [nameCase2, setNameCase2] = useState(null);
    const [apiDataCase2, setApiDataCase2] = useState(null);
    const [dialogDataCase2, setDialogDataCase2] = useState(null);
    // Thêm state cho handleClickUpgrade
    const [monthlyPeriodDescriptionCase2, setMonthlyPeriodDescriptionCase2] = useState(null);
    const [yearlyPeriodDescriptionCase2, setYearlyPeriodDescriptionCase2] = useState(null);
    const [departmentCodeCase2, setDepartmentCodeCase2] = useState(null);
    const [isUpgradeFromClick, setIsUpgradeFromClick] = useState(false);
    const scrollContainerRef = React.useRef(null);
    const [maxHeight, setMaxHeight] = React.useState('calc(100vh - 350px)');

    // Modal xác nhận xóa KPI
    const [openDeleteKpiModal, setOpenDeleteKpiModal] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState("");

    // Table chọn dòng
    const [selected, setSelected] = useState([]);

    // type đơn vị
    const [unitType, setUnitType] = useState('assign-config');
    const [breadcrumbLabel, setBreadcrumbLabel] = useState("Giao chỉ tiêu (KPI)");
    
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
            return { year: null, month: null };
        }
        if (planning instanceof Date && !isNaN(planning)) {
            return { year: planning.getFullYear(), month: planning.getMonth() + 1 };
        }
        const str = String(planning || "").trim();
        if (str.includes("/")) {
            const [m, y] = str.split("/").map((x) => Number(x));
            if (Number.isFinite(m) && Number.isFinite(y)) return { year: y, month: m };
        }
        // Không fallback về ngày hiện tại, trả về null
        return { year: null, month: null };
    };

    // Tính toán year và month từ term và plan để truyền vào ActionsComponent
    // (backward compatible với planning cũ)
    const { year, month } = useMemo(() => {
        // Fallback về planning cũ nếu có
        if (searchParams.planning) {
            return getYearMonthFromPlanning(searchParams.planning);
        }
        // Nếu không có planning, return null (ActionsComponent chỉ dùng để comment)
        return { year: null, month: null };
    }, [searchParams.planning]);

    // ===================== SEARCH LIST =====================
    const handleSearch = useCallback((params) => {
        // Sử dụng params truyền vào hoặc lấy từ state hiện tại
        const currentParams = params || searchParams;
        
        // Lấy monthly_period_ids từ plan (có thể là array hoặc single object)
        let monthly_period_ids = null;
        if (currentParams.plan) {
            if (Array.isArray(currentParams.plan)) {
                // Nếu là array (multi-select)
                monthly_period_ids = currentParams.plan
                    .map(p => p?.id || p?.value)
                    .filter(id => id != null);
            } else {
                // Nếu là single object
                const planId = currentParams.plan?.id || currentParams.plan?.value;
                if (planId) {
                    monthly_period_ids = [planId];
                }
            }
        }

        // Lấy yearly_period_id từ term (kỳ năm)
        let yearly_period_id = null;
        if (currentParams.term) {
            const termId = currentParams.term?.id || currentParams.term?.value || null;
            if (termId) {
                yearly_period_id = termId;
            }
        }

        // Fallback về planning cũ nếu không có term/plan (để backward compatible)
        let year = null;
        let month = null;
        if (!currentParams.term && !currentParams.plan && currentParams.planning) {
            const { year: y, month: m } = getYearMonthFromPlanning(currentParams.planning);
            year = y;
            month = m;
        }

        const filterConditions = {
            keyword: currentParams.searchText || '',
            department_ids: currentParams.unit?.id ? [currentParams.unit.id] : null,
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
        };

        // Dùng monthly_period_ids nếu có, ngược lại dùng year/month (backward compatible)
        if (monthly_period_ids && monthly_period_ids.length > 0) {
            filterConditions.monthly_period_ids = monthly_period_ids;
        } else if (year && month && unitType !== UNIT_TYPE.DEPARTMENT_HEAD) {
            filterConditions.year = year;
            filterConditions.month = month;
        }

        // Truyền yearly_period_id khi chọn kỳ năm
        if (yearly_period_id) {
            filterConditions.yearly_period_id = yearly_period_id;
        }

        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: filterConditions,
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


    const handleClickRow = (id) => {
        history.push({
            pathname: `${PATH_ROUTE.createKPI}/${id}`,
            state: {
                componentType: COMPONENT_TYPE.VIEW_DETAIL,
            },
        });
    }

    // ===================== EDIT KPI =====================
    
    const handleEdit = useCallback(({id}) => {
        history.push({
            pathname: `${PATH_ROUTE.createKPI}/${id}`,
            state: {
                componentType: COMPONENT_TYPE.EDIT,
            },
        });
    }, [history]);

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
        const parentId = event?.request_id?.id;
        if (parentId == null) return;
        const children = event?.request_id?.children || [];
        const idUserLogin = userInfo?.id ?? userInfo?.uid;
        const targetId = getDetailRequestIdFromChildren(children, parentId, idUserLogin);
        window.open(
            `${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${targetId}`,
            '_blank'
        );
    }, [userInfo?.id, userInfo?.uid]);


    // ===================== DELETE KPI =====================
    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteKpiModal();
    };

    const handleConfirmDeleteKpi = async () => {
        setIsLoading(true);
        try {
            const params = {
                login: userInfo.login,
                params: { assign_id: itemIdToDelete },
            };

            const response = await deleteAssignApi(params);
            const result = response?.data?.result;

            if (result?.RESULT === 'SUCCESS') {
                toastSuccess('Xóa bảng giao KPI thành công');
                handleSearch();
                setOpenDeleteKpiModal();
            } else {
                const errorMessage = result?.MESSAGE || 'Đã có lỗi khi xóa bảng giao KPI';
                toastFail(errorMessage);
            }
        } catch (error) {
            console.error('[KpiList] deleteAssignApi error:', error);
            toastFail('Đã có lỗi khi xóa bảng giao KPI');
        } finally {
            setIsLoading(false);
        }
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
            state: {
                componentType: COMPONENT_TYPE.EDIT,
            },
        });
    }, [existingDraftId, history, setOpenConfirm1]);

    // Xử lý khi người dùng chọn "nâng cấp" ở PopupConfirm2
    const onUpgrade = useCallback(async () => {
        // Kiểm tra nếu objectives_data không rỗng => chuyển đến màn hình khai báo Bảng giao mới
        const objectivesData = apiDataCase2?.objectives_data || [];
        
        // Nếu là từ handleClickUpgrade và có objectives_data
        if (isUpgradeFromClick && Array.isArray(objectivesData) && objectivesData.length > 0) {
            const event = dialogDataCase2; // Lưu event vào dialogDataCase2 trong handleCase2Upgrade
            if (event) {
                const data = {
                    unit: {
                        id: event.department_id?.id,
                        value: event.department_id?.id,
                        label: event.department_id?.name,
                        data: { 
                            id: event.department_id?.id, 
                            name: event.department_id?.name, 
                            code: event.department_id?.code 
                        }
                    },
                    term: {
                        id: event.yearly_period_id?.id,
                        value: event.yearly_period_id?.id,
                        label: event.yearly_period_id?.description,
                        data: event.yearly_period_id
                    },
                    planning_period: {
                        id: event.monthly_period_id?.id,
                        value: event.monthly_period_id?.id,
                        label: event.monthly_period_id?.description,
                        data: event.monthly_period_id
                    }
                };
                setOpenConfirm2();
                handleCase3Create(apiDataCase2, data, true); // isUpgrade = true
                return;
            }
        }
        
        // Nếu là từ handleSubmitSelectYear và có objectives_data
        if (!isUpgradeFromClick && Array.isArray(objectivesData) && objectivesData.length > 0 && dialogDataCase2) {
            setOpenConfirm2();
            handleCase3Create(apiDataCase2, dialogDataCase2, true); // isUpgrade = true
            return;
        }

        setIsLoading(true);
        
        const increaseVersion = (str) => {
            if (!str) return str;
            return str.replace(/(\d+)$/, (n) => String(+n + 1).padStart(n.length, '0'));
        };

        const payload = {
            login: userInfo.login,
            id: currentIdCase2,
            params: {
                version: increaseVersion(versionCase2),
                code: increaseVersion(codeCase2),
                name: nameCase2,
            },
        };

        try {
            const response = await createNewVersionApi(payload);
            const result = response?.data?.result;
            
            if (result?.RESULT === 'SUCCESS') {
                // Lấy id từ response để navigate đến màn detail
                const newVersionId = result?.DATA?.record?.id;
                
                if (newVersionId) {
                    // Đóng popup
                    setOpenConfirm2();
                    // Navigate đến trang detail với id mới để hiển thị data
                    history.push({
                        pathname: `${PATH_ROUTE.createKPI}/${newVersionId}`,
                        state: {
                            componentType: isUpgradeFromClick ? COMPONENT_TYPE.EDIT : COMPONENT_TYPE.VIEW_DETAIL
                        }
                    });
                } else {
                    // Nếu không có id, chỉ đóng popup và reload danh sách
                    setOpenConfirm2();
                    handleSearch();
                }
            } else {
                // Nếu tồn tại bản ghi bảng giao KPI đơn vị con đang ở trạng thái ĐANG SOẠN THẢO => hệ thống thông báo lỗi và quay về màn hình danh sách bảng giao
                const errorMessage = result?.MESSAGE || 'Đã có lỗi khi tạo Phiên bản mới';
                toastFail(errorMessage);
                // Đóng popup
                setOpenConfirm2();
            }
        } catch (error) {
            console.error('[KpiList] createNewVersionApi error:', error);
            toastFail('Đã có lỗi khi tạo Phiên bản mới');
        } finally {
            setIsLoading(false);
        }
    }, [currentIdCase2, versionCase2, codeCase2, nameCase2, userInfo.login, setOpenConfirm2, handleSearch, history, apiDataCase2, dialogDataCase2, isUpgradeFromClick])

    const handleCase1 = (apiData) => {
        setExistingDraftId(apiData?.record_id?.id || null);
        setOpenConfirm1();
    };

    // Hàm xử lý case 2 cho handleSubmitSelectYear và handleClickCreateNewPeriod
    // Format message cũ: "Đã tồn tại Bảng giao KPI đơn vị [Tên đơn vị], kỳ kế hoạch [Năm], Phiên bản [Mã phiên bản]..."
    const handleCase2 = (apiData, dialogData) => {
        const currentData = apiData?.current_version_data || {};
        const departmentName = currentData?.department_id?.name;
        const currentId = currentData?.id;
        const yearlyPeriodYear = currentData?.yearly_period_id?.year;
        const version = currentData?.version;
        const name = currentData?.name;
        const code = currentData?.code;

        setDepartmentNameCase2(departmentName);
        setCurrentIdCase2(currentId);
        setYearlyPeriodIdCase2(yearlyPeriodYear);
        setVersionCase2(version);
        setCodeCase2(code);
        setNameCase2(name);
        setApiDataCase2(apiData);
        setDialogDataCase2(dialogData);
        setIsUpgradeFromClick(false); // Format cũ cho các case khác
        setOpenConfirm2();
    };

    // Hàm xử lý case 2 CHỈ cho handleClickUpgrade (click icon nâng cấp ở table)
    // Format message mới: "Đã tồn tại Bảng giao chỉ tiêu (KPI) kỳ [Kỳ kế hoạch/Kỳ năm], phiên bản [Mã phiên bản] của đơn vị [Mã - Tên đơn vị]..."
    const handleCase2Upgrade = (apiData, event) => {
        const currentData = apiData?.current_version_data || {};
        const departmentName = currentData?.department_id?.name || event.department_id?.name;
        const departmentCode = currentData?.department_id?.code || event.department_id?.code;
        const currentId = currentData?.id;
        const version = currentData?.version || event.version;
        const name = currentData?.name;
        const code = currentData?.code;
        const monthlyPeriodDescription = event.monthly_period_id?.description;
        const yearlyPeriodDescription = event.yearly_period_id?.description;

        setDepartmentNameCase2(departmentName);
        setDepartmentCodeCase2(departmentCode);
        setCurrentIdCase2(currentId);
        setVersionCase2(version);
        setCodeCase2(code);
        setNameCase2(name);
        setMonthlyPeriodDescriptionCase2(monthlyPeriodDescription);
        setYearlyPeriodDescriptionCase2(yearlyPeriodDescription);
        setApiDataCase2(apiData);
        setDialogDataCase2(event); // Lưu event để dùng trong onUpgrade
        setIsUpgradeFromClick(true);
        setOpenConfirm2();
    };

    const handleCase3Error = (apiData) => {
        const childSummary = apiData?.child_department_assign_summary || {};
        const unitsNotDeclared = (childSummary.no_assign || []).map(item => ({
            name: item?.department?.name || '',
        }));
        const unitsDeclared = (childSummary.has_assign || []).map(item => ({
            name: item?.department?.name || '',
            status: item?.assign_state || '',
        }));

        setSubordinateUnitsData({
            unitsNotDeclared,
            unitsDeclared,
        });
        setOpenConfirm3();
    };

    const handleCase3Create = (apiData, data, isUpgrade = false) => {
        const {
            objectives_data = [],
            related_assign_ids = [],
            objective_month_main_id,
            additional_objective_ids = [],
            kpi_plan_id,
            current_version_data,
            kpi_objective_main_id
        } = apiData;

        const resolvedAdditionalObjectiveIds =
            Array.isArray(additional_objective_ids) && additional_objective_ids.length > 0
                ? additional_objective_ids
                : current_version_data?.additional_objective_ids || [];

        // Nếu objectives_data không rỗng => lấy từ kpi_objective_main_id (cùng cấp với current_version_data)
        // Nếu objectives_data rỗng => lấy từ current_version_data.kpi_objective_main_id
        const kpi_objective_main_data = (objectives_data && objectives_data.length > 0) 
            ? kpi_objective_main_id 
            : current_version_data?.kpi_objective_main_id || null;

        // Format: mm/yyyy
        const planningPeriodFormatted = data?.planning_period?.data?.description;

        // Lấy tên đơn vị từ dialog
        const departmentName = data?.unit?.data?.department_name || data?.unit?.data?.name;
        // Lấy mã đơn vị từ dialog
        const departmentCode = data?.unit?.data?.department_code || data?.unit?.data?.code;
        // Lấy thông tin kỳ năm và kỳ kế hoạch từ dialog
        const termData = data?.term?.data || {};
        const planningPeriodData = data?.planning_period?.data || {};
        const { description: monthlyPeriodDescription } = data.planning_period.data;
        // Lấy thông tin đơn vị (id, name, code)
        const departmentInfo = {
            id: data.unit.data.department_id || data.unit.data.id,
            name: departmentName,
            code: departmentCode
        };

        history.push({
            pathname: PATH_ROUTE.createKPI,
            state: {
                objectives_data,
                related_assign_ids,
                objective_month_main_id,
                additional_objective_ids: resolvedAdditionalObjectiveIds,
                planning_period: planningPeriodFormatted,
                departmentId: data.unit.data.department_id || data.unit.data.id,
                departmentName,
                departmentCode,
                departmentInfo,
                monthlyPeriodId: data.planning_period.data.id,
                termData, // Thông tin kỳ năm
                planningPeriodData, // Thông tin kỳ kế hoạch
                componentType: COMPONENT_TYPE.CREATE,
                kpi_plan_id,
                monthlyPeriodDescription,
                isUpgrade, // Flag để biết đây là upgrade từ case 2
                kpi_objective_main_data, // Thông tin mục tiêu kế hoạch năm
            },
        });

        setPopupSelectYear(false);
    };

    /* Hàm xử lý data từ PopupSelectYear */
    const handleSubmitSelectYear = useCallback(async (data) => {
        setIsLoading(true);
        try {
            const departmentId = data.unit?.data?.id || data.unit?.id || data.unit?.value || userInfo.department_id;
            const { id: monthlyPeriodId } = data.planning_period.data;

            const response = await checkCreateKpiAssignApi({
                login: userInfo.login,
                params: {
                    department_id: Number(departmentId),
                    monthly_period_id: Number(monthlyPeriodId),
                },
            });

            const result = response?.data?.result;
            const apiData = result?.DATA;
            
            // Kiểm tra nếu API trả về lỗi
            if (result?.RESULT === 'ERROR' || !apiData) {
                const errorMessage = result?.MESSAGE || 'Có lỗi xảy ra khi kiểm tra bảng giao';
                toastFail(errorMessage);
                return;
            }

            // === CASE 1: Đã tồn tại bản nháp ===
            if (apiData.case === 1) {
                handleCase1(apiData);
                return;
            }

            // === CASE 2: Có thể nâng cấp ===
            if (apiData.case === 2 && apiData.case_type === 'can_upgrade') {
                // Nếu objectives_data không rỗng => chuyển thẳng đến màn hình khai báo Bảng giao mới
                const objectivesData = apiData?.objectives_data || [];
                if (Array.isArray(objectivesData) && objectivesData.length > 0) {
                    handleCase3Create(apiData, data, true); // isUpgrade = true
                    return;
                }
                // Nếu objectives_data rỗng => hiển thị popup xác nhận nâng cấp
                handleCase2(apiData, data);
                return;
            }

            // === CASE 2: Lỗi (đơn vị cấp dưới chưa khai báo hoặc có lỗi) ===
            if (apiData.case === 2 && apiData.case_type === 'error') {
                handleCase3Error(apiData);
                return;
            }

            // === CASE 3: Đơn vị cấp dưới chưa khai báo hoặc có lỗi ===
            if (apiData.case === 3 && apiData.case_type === 'error') {
                handleCase3Error(apiData);
                return;
            }

            // === CASE 3: Tạo mới ===
            if (apiData.case === 3 && apiData.case_type === 'create') {
                handleCase3Create(apiData, data);
                return;
            }
        } catch (error) {
            console.error('Error checking existing kpi assign month:', error);
            toastFail('Đã xảy ra lỗi khi xử lý yêu cầu.');
        } finally {
            setIsLoading(false);
        }
    }, [userInfo.login, toastFail, history, setPopupSelectYear]);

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

    const handleClickUpgrade = (event) => {
        // id đơn vị
        const department_id = event.department_id?.id;
        // tên đơn vị
        const department_name = event.department_id?.name;
        // mã đơn vị
        const department_code = event.department_id?.code;

        // object kỳ kế hoạch
        const monthly_period_data = event.monthly_period_id;
        // id kỳ kế hoạch
        const monthly_period_id = event.monthly_period_id?.id;
        // mô tả kỳ kế hoạch
        const monthly_period_description = event.monthly_period_id?.description;

        // mô tả kỳ năm
        const yearly_period_description = event.yearly_period_id?.description;

        // mã phiên bản
        const version_rc = event.version;

        if (monthly_period_data?.modify_deadline) {
            const currentDate = new Date();
            const endDate = new Date(monthly_period_data.modify_deadline);

            if (currentDate >= endDate) {
                toastFail('Đã quá hạn giao chỉ tiêu cá nhân');
                return;
            }
        }

        const params = {
            login: userInfo.login,
            params: {
                department_id: department_id,
                monthly_period_id: monthly_period_id,
            },
        };

        const callback = (responseData) => {
            const apiData = responseData;
            
            // === CASE 1: Đã tồn tại bản nháp ===
            if (apiData.case === 1) {
                handleCase1(apiData);
                return;
            }

            // === CASE 2: Có thể nâng cấp ===
            if (apiData.case === 2 && apiData.case_type === 'can_upgrade') {
                // Hiển thị popup xác nhận trước khi xử lý
                handleCase2Upgrade(apiData, event);
                return;
            } else {
                toastFail('Không đủ điều kiện nâng cấp');
            }
        };

        dispatch(kpiListAction.checkCreateKpiAssign({ params, callback }));
    };

    const handleClickCreateNewPeriod = (event) => {
        const department_id = event.department_id?.id;
        const department_name = event.department_id?.name;
        const department_code = event.department_id?.code;
        const yearly_period_id = event.yearly_period_id?.id;
        const yearly_period_year = event.yearly_period_id?.year;
        const yearly_period_description = event.yearly_period_id?.description;
        const monthly_period_id = event.monthly_period_id?.id;
        const monthly_period_description = event.monthly_period_id?.description;
        const monthly_period_data = event.monthly_period_id;

        if (monthly_period_data?.modify_deadline) {
            const currentDate = new Date();
            const endDate = new Date(monthly_period_data.modify_deadline);

            if (currentDate >= endDate) {
                toastFail('Đã quá hạn giao chỉ tiêu cá nhân');
                return;
            }
        }

        dispatch(
            kpiListAction.getKpiListYearlyPeriod(
                {
                    login: userInfo.login,
                    params: {
                        limit: limit,
                        page: page,
                        filter_conditions: {
                            keyword: '',
                            get_past: false,
                        }
                    },
                },
                (yearlyPeriodList) => {
                    if (!yearlyPeriodList?.records) {
                        toastFail('Không lấy được danh sách kỳ năm');
                        return;
                    }

                    const yearlyIndex = yearlyPeriodList.records.findIndex(
                        (item) => item.id === yearly_period_id
                    );

                    if (yearlyIndex === -1) {
                        toastFail('Không tìm thấy kỳ năm hiện tại');
                        return;
                    }

                    dispatch(
                        kpiListAction.getKpiListMonthlyPeriod(
                            {
                                login: userInfo.login,
                                params: {
                                    yearly_period_id: yearly_period_id,
                                },
                            },
                            (monthlyPeriodList) => {
                                if (!monthlyPeriodList?.records) {
                                    toastFail('Không lấy được danh sách kỳ tháng');
                                    return;
                                }

                                const monthlyIndex = monthlyPeriodList.records.findIndex(
                                    (item) => item.id === monthly_period_id
                                );

                                if (monthlyIndex === -1) {
                                    toastFail('Không tìm thấy kỳ tháng hiện tại');
                                    return;
                                }

                                let nextMonthlyPeriodData = null;
                                let yearlyPeriodData = null;

                                if (monthlyIndex < monthlyPeriodList.records.length - 1) {
                                    nextMonthlyPeriodData = monthlyPeriodList.records[monthlyIndex + 1];
                                    yearlyPeriodData = yearlyPeriodList.records[yearlyIndex];
                                } else {
                                    if (yearlyIndex === yearlyPeriodList.records.length - 1) {
                                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                                        return;
                                    }

                                    yearlyPeriodData = yearlyPeriodList.records[yearlyIndex + 1];

                                    dispatch(
                                        kpiListAction.getKpiListMonthlyPeriod(
                                            {
                                                login: userInfo.login,
                                                params: {
                                                    yearly_period_id: yearlyPeriodData.id,
                                                },
                                            },
                                            (nextMonthlyPeriodList, error) => {
                                                if (error || !nextMonthlyPeriodList?.records || nextMonthlyPeriodList.records.length === 0) {
                                                    toastFail('Không có kỳ tháng trong kỳ năm tiếp theo');
                                                    return;
                                                }

                                                const firstMonthlyPeriod = nextMonthlyPeriodList.records[0];
                                                processCreateNewPeriod(firstMonthlyPeriod, yearlyPeriodData);
                                            }
                                        )
                                    );
                                    return;
                                }

                                processCreateNewPeriod(nextMonthlyPeriodData, yearlyPeriodData);
                            }
                        )
                    );
                }
            )
        );

        const processCreateNewPeriod = (targetMonthlyPeriod, targetYearlyPeriod) => {
            const params = {
                login: userInfo.login,
                params: {
                    department_id: department_id,
                    monthly_period_id: targetMonthlyPeriod?.id,
                },
            };

            const callback = (responseData) => {
                const apiData = responseData;
                
                // === CASE 1: Đã tồn tại bản nháp ===
                if (apiData.case === 1) {
                    handleCase1(apiData);
                    return;
                }

                // === CASE 2: Có thể nâng cấp ===
                if (apiData.case === 2 && apiData.case_type === 'can_upgrade') {
                    const dataForCase2 = {
                        unit: {
                            id: department_id,
                            value: department_id,
                            label: department_name,
                            data: { id: department_id, name: department_name, code: department_code }
                        },
                        term: {
                            id: targetYearlyPeriod?.id,
                            value: targetYearlyPeriod?.id,
                            label: targetYearlyPeriod?.description,
                            data: targetYearlyPeriod
                        },
                        planning_period: {
                            id: targetMonthlyPeriod?.id,
                            value: targetMonthlyPeriod?.id,
                            label: targetMonthlyPeriod?.description,
                            data: targetMonthlyPeriod
                        }
                    };
                    // Nếu objectives_data không rỗng => chuyển thẳng đến màn hình khai báo Bảng giao mới
                    const objectivesData = apiData?.objectives_data || [];
                    if (Array.isArray(objectivesData) && objectivesData.length > 0) {
                        handleCase3Create(apiData, dataForCase2, true); // isUpgrade = true
                        return;
                    }
                    // Nếu objectives_data rỗng => hiển thị popup xác nhận nâng cấp
                    handleCase2(apiData, dataForCase2);
                    return;
                }

                // === CASE 2: Lỗi (đơn vị cấp dưới chưa khai báo hoặc có lỗi) ===
                if (apiData.case === 2 && apiData.case_type === 'error') {
                    handleCase3Error(apiData);
                    return;
                }

                // === CASE 3: Đơn vị cấp dưới chưa khai báo hoặc có lỗi ===
                if (apiData.case === 3 && apiData.case_type === 'error') {
                    handleCase3Error(apiData);
                    return;
                }

                // === CASE 3: Tạo mới ===
                if (apiData.case === 3 && apiData.case_type === 'create') {
                    const data = {
                        unit: {
                            id: department_id,
                            value: department_id,
                            label: department_name,
                            data: { id: department_id, name: department_name, code: department_code }
                        },
                        term: {
                            id: targetYearlyPeriod?.id,
                            value: targetYearlyPeriod?.id,
                            label: targetYearlyPeriod?.description,
                            data: targetYearlyPeriod
                        },
                        planning_period: {
                            id: targetMonthlyPeriod?.id,
                            value: targetMonthlyPeriod?.id,
                            label: targetMonthlyPeriod?.description,
                            data: targetMonthlyPeriod
                        }
                    };

                    handleCase3Create(responseData, data);
                    return;
                }

                // Default: Không đủ điều kiện
                toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
            };

            dispatch(kpiListAction.checkCreateKpiAssign({ params, callback }));
        };
    };

    // ===================== TABLE COLUMNS =====================
    const cols = useMemo(
        () => columns(clickDeleteButton, handleEdit, handleClone, handleVersion, handleClickLink,
            unitType, handleClickUpgrade, handleClickCreateNewPeriod),
        [handleEdit, handleClone, handleVersion, handleClickLink, unitType,
            handleClickUpgrade, handleClickCreateNewPeriod]
    );
    // const childrenColumns = useMemo(() => getChildrenColumns(), []);

    // ===================== LIFECYCLE =====================

    // Load lại khi đổi page/limit
    useEffect(() => {
        handleSearch();
    }, [page, limit, unitType]);

    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? (headerPageEl.getBoundingClientRect().height + 20)
                : 0;
            
            const filterKpiAreaEl = document.querySelector('.filter-kpi-ctrl');
            const filterKpiAreaHeight = filterKpiAreaEl 
                ? filterKpiAreaEl.getBoundingClientRect().height
                : 0;

            const wrapPlanActionsEl = document.querySelector('.wrap-plan-actions');
            const wrapPlanActionsHeight = wrapPlanActionsEl
                ? wrapPlanActionsEl.getBoundingClientRect().height
                : 0;

            const footerEl = document.querySelector('.wrap-footer');
            const footerHeight = footerEl
                ? footerEl.getBoundingClientRect().height
                : 0;

            const paginationEl = document.querySelector('.pagination-wrapper');
            const paginationHeight = paginationEl
                ? paginationEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + filterKpiAreaHeight + wrapPlanActionsHeight + footerHeight + paginationHeight;
            let calculatedMaxHeight = viewportHeightPx - totalOffset - 50;
            
            const scrollContainerEl = scrollContainerRef.current;
            if (scrollContainerEl && calculatedMaxHeight > 0) {
                setMaxHeight(`${calculatedMaxHeight}px`);
                
                setTimeout(() => {
                    const actualHeight = scrollContainerEl.getBoundingClientRect().height;
                    const ratio = actualHeight / calculatedMaxHeight;
                    
                    if (ratio > 0 && ratio < 1) {
                        const adjustedMaxHeight = calculatedMaxHeight / ratio;
                        setMaxHeight(`${adjustedMaxHeight}px`);
                    }
                }, 1000);
            } else {
                setMaxHeight(`${calculatedMaxHeight}px`);
            }
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const filterKpiAreaEl = document.querySelector('.filter-kpi-ctrl');
        const wrapPlanActionsEl = document.querySelector('.wrap-plan-actions');
        const footerEl = document.querySelector('.wrap-footer');
        const paginationEl = document.querySelector('.pagination-wrapper');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) {
            resizeObserver.observe(headerPageEl);
        }
        if (filterKpiAreaEl) {
            resizeObserver.observe(filterKpiAreaEl);
        }
        if (wrapPlanActionsEl) {
            resizeObserver.observe(wrapPlanActionsEl);
        }
        if (footerEl) {
            resizeObserver.observe(footerEl);
        }
        if (paginationEl) {
            resizeObserver.observe(paginationEl);
        }
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    // Không set unit mặc định từ userInfo
    // useEffect(()=>{
    //             if(userInfo?.department_id){
    //                 const newData = convertDataList([{id: userInfo?.department_id, code: userProfile?.department_code, name: userProfile?.department_name}]);
    //                 setSearchParams({
    //                     ...searchParams,
    //                     unit: Array.isArray(newData) && newData?.length > 0 ? newData[0] : {},
    //                 });
    //                 setCanSearchWithUnit(true);
    //             }
    // },[userInfo?.department_id, userProfile?.department_code]);

    // Breadcrumb
    useEffect(() => {
        let label = "Giao chỉ tiêu (KPI)";
        let breadcrumbPath = PATH_ROUTE.kpiBoardManagement;

        setBreadcrumbLabel(label);

        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: "EWG", path: "/home-page" },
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
            <Box ref={scrollContainerRef}>
                <CustomizedGroupTable
                    defaultCollapse
                    hideExpandIcon={true}
                    handleClickRow={handleClickRow}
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
                    height={maxHeight}
                    {...(Array.isArray(kpiList) && kpiList.length > 0 && {
                        styleScrollX: {
                            overflowX: "auto",
                            overflowY: "auto",
                            xl: { overflowX: "auto" },
                        }
                    })}
                    loading={loading}
                />
            </Box>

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

            <PopupConfirm2
                open={openConfirm2}
                yearlyPeriodIdCase2={yearlyPeriodIdCase2}
                departmentNameCase2={departmentNameCase2}
                versionCase2={versionCase2}
                monthlyPeriodDescriptionCase2={monthlyPeriodDescriptionCase2}
                yearlyPeriodDescriptionCase2={yearlyPeriodDescriptionCase2}
                departmentCodeCase2={departmentCodeCase2}
                isUpgradeFromClick={isUpgradeFromClick}
                onClose={setOpenConfirm2}
                onUpgrade={onUpgrade}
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
                        Bạn có muốn xóa bảng giao này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
