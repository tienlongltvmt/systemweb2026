import React, { useEffect, useState, useCallback } from 'react';
import { useLocation } from "react-router-dom";
import { Box, Typography } from '@material-ui/core';
import { getUserInfoAruze } from "@commons/storage";
import { 
    getGroupKpiListAction, 
    getMemberGroupKpiListAction, 
    createAssignedTargetsAction, 
    detailKPIAction, 
    deleteKPIV1Action,
    setAssignTypeAction 
} from "@services/actions/kpiList";
import { useDispatch, useSelector } from "react-redux";
import { icons } from '@assets/index';
import CommonDialog from '@newCommon/Dialog';

import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';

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

    const { year, month, type, id } = location.state || {};

    console.log("Route state:", year, month, type, id);
    
  useEffect(() => {
    if (type) {
      dispatch(setAssignTypeAction(type));
    }
  }, [type, dispatch]);
    const idCreateAssignmentTableObject = useSelector((state) => state?.kpiList?.idCreateAssignmentTableObject );
    
    const kpiGroupList = useSelector((state) => state?.kpiList?.kpiGroupList);
    const personnel = useSelector((state) => state?.kpiList?.personnel);
    const detailKPI = useSelector((state) => state?.kpiList?.detailKPI);

    const userInfo = getUserInfoAruze();

    const [searchParams, setSearchParams] = useState({
        searchText: "",
        unit: "",
        status: "",
        planning: new Date(),
    });

    useEffect(() => {
        getGroupKpiList();
        getMemberList();
    }, []);

    const getGroupKpiList = useCallback(() => {
        
        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || "",
                },
            },
        };
        
        dispatch(getGroupKpiListAction(req));
    }, [dispatch, idCreateAssignmentTableObject, searchParams, userInfo.login]);

    
    const getMemberList = useCallback(() => {
        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || "",
                    department_id: userInfo.department_id || "",
                },
            },
        };
        
        dispatch(getMemberGroupKpiListAction(req));
    }, [dispatch, idCreateAssignmentTableObject, searchParams, userInfo]);


    // helper buildParams
    const buildParams = (data = {}, selectedKPI, parentId) => {
        const base = {
            objective_month_item_id: parentId || "",
            kpi_id: selectedKPI?.id || "",
            assign_ratio: +data.formData?.assign_ratio || 1,
            assign_amount: data.formData?.assign_amount || "",
            note: data.formData?.note || "",
        };

        if (type === "employee") {
            return {
                ...base,
                employee_id: data.selectedPerson?.id || "",
            };
        } else if (type === "department") {
            return {
                ...base,
                department_id: data.selectedPerson?.id || "",
            };
        } else {
            return base;
        }
    };

    // Tạo cấu trúc bảng
    const mergedList = kpiGroupList.map((kpi) => ({
        ...kpi,
        children: kpi.children.map((child) => ({
            ...child,
            persons: personnel.map((p) => {
                const found = child.assignments?.some((a) => a.id === p.id);
                return {
                    ...p,
                    status: found ? 1 : 0,
                };
            }),
        })),
    }));

    const [expandedCategories, setExpandedCategories] = useState([]);
    const [openPopup, setOpenPopup] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [selectedKPI, setSelectedKPI] = useState(null);
    const [openDeliverKPI, setOpenDeliverKPI] = useState(false);
    const [openDeleteTargetModal, setOpenDeleteTargetModal] = useState(false);

    const toggleCategory = (category) => {
        const hasChildren = Array.isArray(category?.children) && category.children.length > 0;
        if (!hasChildren) return;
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
            ? {
                employee_id: person.id || "",
                kpi_id: kpi?.id || "",
                objective_month_item_id: parentId,
            }
            : {
                department_id: person.id || "",
                kpi_id: kpi?.id || "",
                objective_month_item_id: parentId,
            };

        const req = {
            login: userInfo.login,
            id: idCreateAssignmentTableObject?.id || id,
            params,
        };

        dispatch(detailKPIAction(req));
    }, [dispatch, kpiGroupList, type, userInfo, idCreateAssignmentTableObject]);

    const handleViewAssigned = (personId, kpiId) => {
        const person = personnel.find(p => p.id === personId);
        const kpi = kpiGroupList
            .flatMap(kpi => kpi.children)
            .find(child => child.id === kpiId);

        if (person && kpi) {
            setSelectedPerson(person);
            setSelectedKPI(kpi);
            setOpenPopup(true);
            kpiDetail(person, kpi);
        }
    };

    const handleAssignKPI = (personId, kpiId) => {
        const person = personnel.find(p => p.id === personId);
        const kpi = kpiGroupList
            .flatMap(kpi => kpi.children)
            .find(child => child.id === kpiId);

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

    const onEdit = () => {
        console.log('Edit KPI assignment:', selectedPerson, selectedKPI);
    };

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
            params: {
                data: buildParams(data, selectedKPI, parentId),
            },
        };

        const callback = () => {
            getMemberList();
            getGroupKpiList();
        };
        dispatch(createAssignedTargetsAction(req, callback));
    };

    const onSaveKPI = (data) => {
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
            params: {
                data: buildParams(data, selectedKPI, parentId),
            },
        };

        const callback = () => {
            getMemberList();
            getGroupKpiList();
        };
        dispatch(createAssignedTargetsAction(req, callback));
    };

    const handleConfirmDeleteTarget = () => {
        let parentId = "";
        for (const parent of kpiGroupList) {
            if ((parent.children || []).some(child => child.id === selectedKPI.id)) {
                parentId = parent.id;
                break;
            }
        }

        const params = type === "employee" 
            ? {
                employee_id: selectedPerson?.id || "",
                objective_month_item_id: parentId,
                kpi_id: selectedKPI?.id || "",
            }
            : {
                department_id: selectedPerson?.id || "",
                objective_month_item_id: parentId,
                kpi_id: selectedKPI?.id || "",
            };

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

    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100,
        pageTitleHeight: 150,
        searchHeight: 90,
        footerHeight: 101,
        showFooter: true,
        padding: 60,
        minHeight: 200,
    });

    return (
        <MainLayout>
            <Box className='create-assign-config'>
                <Header title='Khai báo bảng giao' />

                <Box className='page-content'>
                    <Box className='inner-content'>
                        <TargetAndKPI
                            targetAndKPI={kpiGroupList}
                            expandedCategories={expandedCategories}
                            toggleCategory={toggleCategory}
                            dynamicListHeight={dynamicListHeight}
                        />
                        <PersonnelList
                            data={mergedList}
                            personnel={personnel}
                            expandedCategories={expandedCategories}
                            handleAssignKPI={handleAssignKPI}
                            handleViewAssigned={handleViewAssigned}
                            dynamicListHeight={dynamicListHeight}
                        />
                    </Box>
                </Box>

                <FooterCpn />
            </Box>

            <PopupViewDetail
                open={openPopup}
                onClose={onClose}
                onEdit={onEdit}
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
                onClose={setOpenDeleteTargetModal}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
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
