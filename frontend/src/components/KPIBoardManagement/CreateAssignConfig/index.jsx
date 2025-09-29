import React, { useEffect, useState, useCallback } from 'react';
import { useLocation } from "react-router-dom";
import { Box, Typography } from '@material-ui/core';
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from 'react-router';
import * as settingCommonAction from "@services/actions/settingCommon";
import { LoadingHelper } from '@helpers/index';

// Import helpers / constants / actions
import { getUserInfoAruze } from "@commons/storage";
import { PATH_ROUTE } from "@constants/pathRoute";
import { 
    getGroupKpiListAction, 
    getMemberGroupKpiListAction, 
    createAssignedTargetsAction, 
    detailKPIAction, 
    deleteKPIV1Action,
    setAssignTypeAction,
    submitProfileAction
} from "@services/actions/kpiList";

import { icons } from '@assets/index';
import CommonDialog from '@newCommon/Dialog';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';

// Import components con
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import TargetAndKPI from './TargetAndKPI';
import PersonnelList from './PersonnelList';
import PopupViewDetail from './PopupViewDetail';
import PopupDeliverKPI from './PopupDeliverKPI';
import FooterCpn from './Footer';

import './index.scss';

export default function CreateAssignConfig() {
    const location = useLocation();
    const dispatch = useDispatch();
    const history = useHistory();

    // ===================== LẤY PARAM TỪ ROUTE =====================
    const query = new URLSearchParams(location.search);
    const year = query.get("year");
    const month = query.get("month");
    const type = query.get("type");
    const id = query.get("id");
    const version = query.get("version");
    const oldVersion = query.get("oldVersion");
    const state = query.get("state");
    const hook = query.get("hook");

    console.log("Route query:", { year, month, type, id, version, oldVersion, state, hook });

    const isVersionMode = hook === "version";

    // Đặt tiêu đề theo hook (chế độ màn hình)
    let title = '';
    let titleBreadcrumb = '';
    switch (hook) {
        case 'add':
            title = 'Thêm mới bảng giao KPI';
            titleBreadcrumb = 'Khai báo';
            break;
        case 'edit':
            title = 'Chỉnh sửa bảng giao KPI';
            titleBreadcrumb = 'Chỉnh sửa';
            break;
        case 'version':
            title = 'Chi tiết bảng giao KPI';
            titleBreadcrumb = 'Chi tiết';
            break;
        case 'copy':
            title = 'Copy bảng giao KPI';
            titleBreadcrumb = 'Copy';
            break;
        default:
            break;
    }

    // ===================== INIT REDUX STATE =====================
    useEffect(() => {
        if (type) {
            // Nếu có type trong route → set vào Redux
            dispatch(setAssignTypeAction(type));
        }
    }, [type, dispatch]);

    // Breadcrumb
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: "EWH", path: "/home-page" },
                { label: "Bảng giao KPI", path: PATH_ROUTE.kpiBoardManagement },
                { label: `${titleBreadcrumb}`, path:  ""},
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    const idCreateAssignmentTableObject = useSelector((state) => state?.kpiList?.idCreateAssignmentTableObject);
    const kpiGroupList = useSelector((state) => state?.kpiList?.kpiGroupList);
    const personnel = useSelector((state) => state?.kpiList?.personnel);
    const detailKPI = useSelector((state) => state?.kpiList?.detailKPI);
    const loading = useSelector((state) => state?.kpiList?.status?.isLoading);
    const userInfo = getUserInfoAruze();

    // ===================== LOCAL STATE =====================
    const [searchParams, setSearchParams] = useState({
        searchTextKpi: "",   // tìm kiếm KPI
        employeeName: "",    // tìm kiếm nhân sự
    });

    const [expandedCategories, setExpandedCategories] = useState([]); // danh mục đang mở rộng
    const [openPopup, setOpenPopup] = useState(false);                 // popup xem chi tiết KPI
    const [openDeliverKPI, setOpenDeliverKPI] = useState(false);       // popup giao KPI
    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useState(false); // modal xác nhận xóa KPI

    const [selectedPerson, setSelectedPerson] = useState(null); // Nhân sự đang chọn
    const [selectedKPI, setSelectedKPI] = useState(null);       // KPI đang chọn

    // ===================== LOAD DỮ LIỆU BAN ĐẦU =====================
    useEffect(() => {
        getGroupKpiList();
        getMemberList();
    }, [searchParams]); // load lại khi searchParams thay đổi

    // ===================== CALL API =====================
    const getGroupKpiList = useCallback(() => {
        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchTextKpi || "",
                },
            },
        };
        dispatch(getGroupKpiListAction(req));
    }, [dispatch, idCreateAssignmentTableObject, searchParams, userInfo.login, id]);

    const getMemberList = useCallback(() => {
        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
            params: {
                filter_conditions: {
                    keyword: searchParams.employeeName || "",
                },
            },
        };
        dispatch(getMemberGroupKpiListAction(req));
    }, [dispatch, idCreateAssignmentTableObject, searchParams, userInfo, id]);

    // ===================== HELPER =====================
    // Tạo params gửi API khi giao KPI
    const buildParams = (data = {}, selectedKPI, parentId) => {
        const base = {
            objective_month_item_id: parentId || "",
            kpi_id: selectedKPI?.id || "",
            assign_ratio: +data.formData?.assign_ratio || 1,
            assign_amount: data.formData?.assign_amount || "",
            note: data.formData?.note || "",
        };

        if (type === "employee") {
            return { ...base, employee_id: data.selectedPerson?.id || "" };
        } else if (type === "department") {
            return { ...base, department_id: data.selectedPerson?.id || "" };
        }
        return base;
    };

    // Map lại dữ liệu KPI + trạng thái nhân sự
    const mergedList = kpiGroupList.map((kpi) => ({
        ...kpi,
        children: kpi.children.map((child) => ({
            ...child,
            persons: personnel.map((p) => {
                const found = child.assignments?.some((a) => a.id === p.id);
                return { ...p, status: found ? 1 : 0 };
            }),
        })),
    }));

    // ===================== HANDLER =====================
    // Toggle expand/collapse KPI cha
    const toggleCategory = (category) => {
        if (!Array.isArray(category?.children) || category.children.length === 0) return;
        const id = category.id;
        setExpandedCategories((prev) =>
            prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
        );
    };

    // Xem chi tiết KPI đã giao cho 1 nhân sự
    const kpiDetail = useCallback((person, kpi) => {
        let parentId = "";
        for (const parent of kpiGroupList) {
            if ((parent.children || []).some(child => child.id === kpi.id)) {
                parentId = parent.id;
                break;
            }
        }

        const params = type === "employee" 
            ? { employee_id: person.id || "", kpi_id: kpi?.id || "", objective_month_item_id: parentId }
            : { department_id: person.id || "", kpi_id: kpi?.id || "", objective_month_item_id: parentId };

        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
            params,
        };

        dispatch(detailKPIAction(req));
    }, [dispatch, kpiGroupList, type, userInfo, idCreateAssignmentTableObject, id]);

    // Khi click vào cell KPI đã giao → mở popup chi tiết
    const handleViewAssigned = (personId, kpiId) => {
        if (isVersionMode) return; // chế độ xem version thì không cho edit
        const person = personnel.find(p => p.id === personId);
        const kpi = kpiGroupList.flatMap(kpi => kpi.children).find(child => child.id === kpiId);

        if (person && kpi) {
            setSelectedPerson(person);
            setSelectedKPI(kpi);
            setOpenPopup(true);
            kpiDetail(person, kpi);
        }
    };

    // Khi click giao KPI → mở popup giao KPI
    const handleAssignKPI = (personId, kpiId) => {
        if (isVersionMode) return;
        const person = personnel.find(p => p.id === personId);
        const kpi = kpiGroupList.flatMap(kpi => kpi.children).find(child => child.id === kpiId);

        if (person && kpi) {
            setSelectedPerson(person);
            setSelectedKPI(kpi);
            setOpenDeliverKPI(true);
        }
    };

    // Close popup xem KPI
    const onClose = () => {
        setOpenPopup(false);
        setSelectedPerson(null);
        setSelectedKPI(null);
    };

    // Close popup giao KPI
    const onCloseDeliverKPI = () => {
        setOpenDeliverKPI(false);
        setSelectedPerson(null);
        setSelectedKPI(null);
    };

    // Khi bấm "Chỉnh sửa"
    const handleEdit = () => {
        history.push(`${PATH_ROUTE.createAssignConfig}?year=${year}&month=${month}&type=${type}&id=${id}&version=${version}&oldVersion=${oldVersion}&hook=edit&state=${state}`);
    };
    // Khi bấm "Trình hồ sơ"
    const handleSubmitProfile = () => {
        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
        };
        const callback = (data) => {
            history.push(`${PATH_ROUTE.detailRequestNew}/${data}`);
        }
        dispatch(submitProfileAction(req, callback));
    }

    // Khi bấm "Bỏ giao" trong popup
    const onCacelDelivery = () => {
        setOpenPopup(false);
        setOpenDeleteTargetModal(true);
    };

    // Khi bấm "Lưu" giao KPI
    const onSave = (data) => {
        let parentId = "";
        for (const parent of kpiGroupList) {
            if ((parent.children || []).some(child => child.id === selectedKPI.id)) {
                parentId = parent.id;
                break;
            }
        }

        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
            params: { data: buildParams(data, selectedKPI, parentId) },
        };

        dispatch(createAssignedTargetsAction(req, () => {
            getMemberList();
            getGroupKpiList();
            setOpenPopup(false);   // đóng popup khi lưu thành công
            setSelectedPerson(null);
            setSelectedKPI(null);
        }));
    };

    // Alias để pass xuống popup giao KPI
    const onSaveKPI = (data) => onSave(data);

    // Xác nhận "Bỏ giao KPI"
    const handleConfirmDeleteTarget = () => {
        let parentId = "";
        for (const parent of kpiGroupList) {
            if ((parent.children || []).some(child => child.id === selectedKPI.id)) {
                parentId = parent.id;
                break;
            }
        }

        const params = type === "employee"
            ? { employee_id: selectedPerson?.id || "", objective_month_item_id: parentId, kpi_id: selectedKPI?.id || "" }
            : { department_id: selectedPerson?.id || "", objective_month_item_id: parentId, kpi_id: selectedKPI?.id || "" };

        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
            params,
        };

        dispatch(deleteKPIV1Action(req, () => {
            getMemberList();
            getGroupKpiList();
        }));

        setOpenDeleteTargetModal(false);
        setSelectedPerson(null);
        setSelectedKPI(null);
    };

    // ===================== DYNAMIC HEIGHT =====================
    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100,
        pageTitleHeight: (isVersionMode && state != 'draft') ? 190 : 150, // check case nếu detail thì là 190
        searchHeight: 90,
        footerHeight: 101,
        showFooter: true,
        padding: 60,
        minHeight: 200,
    });

    // ===================== RENDER =====================
    return (
        <MainLayout>
            <LoadingHelper openDialog={loading} />
            <Box className='create-assign-config'>
                {/* Header */}
                <Header 
                    title={title} 
                    value={type} 
                    version={version} 
                    oldVersion={oldVersion} 
                    month={month} 
                    year={year}
                    state={state}
                />

                {/* Nội dung chính */}
                <Box className='page-content'>
                    <Box className='inner-content'>
                        {/* Danh sách KPI */}
                        <TargetAndKPI
                            targetAndKPI={kpiGroupList}
                            expandedCategories={expandedCategories}
                            toggleCategory={toggleCategory}
                            dynamicListHeight={dynamicListHeight}
                            setSearchParams={setSearchParams}
                        />

                        {/* Danh sách nhân sự */}
                        <PersonnelList
                            data={mergedList}
                            personnel={personnel}
                            expandedCategories={expandedCategories}
                            handleAssignKPI={handleAssignKPI}
                            handleViewAssigned={handleViewAssigned}
                            dynamicListHeight={dynamicListHeight}
                            setSearchParams={setSearchParams}
                            type={type}
                        />
                    </Box>
                </Box>

                {/* Footer */}
                <FooterCpn
                    isVersionMode={isVersionMode}
                    handleEdit={handleEdit}
                    handleSubmitProfile={handleSubmitProfile}
                    state={state}
                />
            </Box>

            {/* Popup xem chi tiết KPI */}
            <PopupViewDetail
                open={openPopup}
                onClose={onClose}
                onCacelDelivery={onCacelDelivery}
                onSave={onSave}
                selectedPerson={selectedPerson}
                selectedKPI={selectedKPI}
                detailKPI={detailKPI}
            />

            {/* Popup giao KPI */}
            <PopupDeliverKPI
                open={openDeliverKPI}
                onClose={onCloseDeliverKPI}
                onSave={onSaveKPI}
                selectedPerson={selectedPerson}
                selectedKPI={selectedKPI}
            />

            {/* Modal xác nhận xóa KPI */}
            <CommonDialog
                open={openDeleteTargetModal}
                onClose={setOpenDeleteTargetModal}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{ margin: '20px 0 10px 0' }}
                primaryButton={{
                    text: 'Xác nhận',
                    variant: 'contained',
                    onClick: handleConfirmDeleteTarget,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: () => setOpenDeleteTargetModal(false),
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center', padding: '0 50px' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn đang thực hiện bỏ giao KPI cho user. Vui lòng xác nhận
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
