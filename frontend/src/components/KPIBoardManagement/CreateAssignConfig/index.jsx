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
            title = `Chi tiết bảng giao KPI tháng ${month}, ${year}`;
            titleBreadcrumb = 'Khai báo';
            break;
        case 'version':
            title = `Chi tiết bảng giao KPI tháng ${month}, ${year}`;
            titleBreadcrumb = 'Xem chi tiết';
            break;
        case 'copy':
            title = 'Thêm mới bảng giao KPI';
            titleBreadcrumb = 'Khai báo';
            break;
        default:
            break;
    }

    // ===================== INIT REDUX STATE =====================
    useEffect(() => {
        if (type) {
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

    const [expandedCategories, setExpandedCategories] = useState([]); 
    const [openPopup, setOpenPopup] = useState(false);                 
    const [openDeliverKPI, setOpenDeliverKPI] = useState(false);       
    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useState(false); 

    const [selectedPerson, setSelectedPerson] = useState(null); 
    const [selectedKPI, setSelectedKPI] = useState(null);       

    // ===================== LOAD DỮ LIỆU BAN ĐẦU =====================
    useEffect(() => {
        getGroupKpiList();
        getMemberList();
    }, [searchParams]); 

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
    const toggleCategory = (category) => {
        if (!Array.isArray(category?.children) || category.children.length === 0) return;
        const id = category.id;
        setExpandedCategories((prev) =>
            prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
        );
    };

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

    const handleViewAssigned = (personId, kpiId) => {
        if (isVersionMode) return;
        const person = personnel.find(p => p.id === personId);
        const kpi = kpiGroupList.flatMap(kpi => kpi.children).find(child => child.id === kpiId);

        if (person && kpi) {
            setSelectedPerson(person);
            setSelectedKPI(kpi);
            setOpenPopup(true);
            kpiDetail(person, kpi);
        }
    };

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

    const onClose = () => {
        setOpenPopup(false);
        setSelectedPerson(null);
        setSelectedKPI(null);
    };

    const onCloseDeliverKPI = () => {
        setOpenDeliverKPI(false);
        setSelectedPerson(null);
        setSelectedKPI(null);
    };

    const handleEdit = () => {
        history.push(`${PATH_ROUTE.createAssignConfig}?year=${year}&month=${month}&type=${type}&id=${id}&version=${version}&oldVersion=${oldVersion}&hook=edit&state=${state}`);
    };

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

    const onCacelDelivery = () => {
        setOpenPopup(false);
        setOpenDeleteTargetModal(true);
    };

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
            setOpenPopup(false);   
            setSelectedPerson(null);
            setSelectedKPI(null);
        }));
    };

    const onSaveKPI = (data) => onSave(data);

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

    // ✅ Khi đóng popup xác nhận xóa → mở lại PopupViewDetail
    const handleCloseDeleteDialog = () => {
        setOpenDeleteTargetModal(false);
        setOpenPopup(true);
    };

    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100,
        pageTitleHeight: (isVersionMode && state != 'draft') ? 190 : 150, 
        searchHeight: 90,
        footerHeight: 101,
        showFooter: true,
        padding: 60,
        minHeight: 200,
    });

    return (
        <MainLayout>
            <LoadingHelper openDialog={loading} />
            <Box className='create-assign-config'>
                <Header 
                    title={title} 
                    value={type} 
                    version={version} 
                    oldVersion={oldVersion} 
                    month={month} 
                    year={year}
                    state={state}
                />

                <Box className='page-content'>
                    <Box className='inner-content'>
                        <TargetAndKPI
                            targetAndKPI={kpiGroupList}
                            expandedCategories={expandedCategories}
                            toggleCategory={toggleCategory}
                            dynamicListHeight={dynamicListHeight}
                            setSearchParams={setSearchParams}
                        />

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

                <FooterCpn
                    isVersionMode={isVersionMode}
                    handleEdit={handleEdit}
                    handleSubmitProfile={handleSubmitProfile}
                    state={state}
                />
            </Box>

            <PopupViewDetail
                open={openPopup}
                onClose={onClose}
                onCacelDelivery={onCacelDelivery}
                onSave={onSave}
                selectedPerson={selectedPerson}
                selectedKPI={selectedKPI}
                detailKPI={detailKPI}
            />

            <PopupDeliverKPI
                open={openDeliverKPI}
                onClose={onCloseDeliverKPI}
                onSave={onSaveKPI}
                selectedPerson={selectedPerson}
                selectedKPI={selectedKPI}
            />

            <CommonDialog
                open={openDeleteTargetModal}
                onClose={handleCloseDeleteDialog}   // ✅ đóng confirm → mở lại ViewDetail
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
                    onClick: handleCloseDeleteDialog,  // ✅ giống onClose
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
