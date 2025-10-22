import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useLocation } from "react-router-dom";
import { getUserInfoAruze } from "@commons/storage";
import { useDispatch, useSelector } from "react-redux";
import { useHistory } from "react-router";
import * as settingCommonAction from "@services/actions/settingCommon";
import { toastSuccess, toastFail } from "@commons/utils";

import { PATH_ROUTE } from "@constants/pathRoute";
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import DeclareDeliveryTable from './DeclareDeliveryTable';
import Footer from './Footer';
import {
    createAssignmentTableAction,
    createAssignedTargetsAction,
    getDetailKpiAction
} from "@services/actions/kpiList";

import './index.scss';

export default function CreatePersonalKPI() {
    const tableRef = useRef(null);
    const location = useLocation();
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const history = useHistory();


    // ===================== LẤY PARAM TỪ ROUTE =====================
    const query = new URLSearchParams(location.search);
    const year = query.get("year");
    const month = query.get("month");
    const type = query.get("type");
    const id = query.get("id");
    const state = query.get("state");
    const hook = query.get("hook");
    const employee = query.get("employee");
    const isFromTeamLead = query.get("isFromTeamLead");
    const backUrl = query.get('backUrl');
    const [dataList, setDataList] = useState([]);
    const [dataParent, setDataParent] = useState({});

    const isDetail = hook === "detail";
    console.log(isDetail, 'isDetail');
    let title = ''
    switch (hook) {
        case 'add':
            title = 'Thêm mới bảng giao KPI cá nhân';
            break;
        case 'edit':
            title = 'Chỉnh sửa bảng giao KPI cá nhân';
            break;
        case 'detail':
            title = 'Chi tiết bảng giao KPI cá nhân';
            break;
        default:
            break;
    }



    const handleContinueProcessing = () => {
        const req = {
            login: userInfo.login,
            params: {
                data: {
                    year,
                    month,
                    department_id: userInfo.department_id,
                },
            },
        };

        // Callback: chuyển route
        const callback = (data) => {
            setDataList(data);
        };

        dispatch(createAssignmentTableAction(req, type, callback));
    };

    const handleDetail = useCallback(() => {
        const req = {
            login: userInfo.login,
            id: id
        };
        const callback = (data) => {
            setDataList(data.items);
            setDataParent(data)
        }
        dispatch(getDetailKpiAction(req, callback));


    }, [history]);


    useEffect(() => {
        if (!id) {
            handleContinueProcessing();
        } else {
            handleDetail();
        }
    }, [id]);


    const handleSaveDraff = async () => {
        if (tableRef.current && tableRef.current.getData) {
            const data = await tableRef.current.getData();
            if (!data) return;

            const valid = data?.rows.some(row => {
                return (Number(row.weight) > 0 && Number(row.target) > 0); // Kiểm tra ít nhất một dòng thỏa mãn
            });

            if (!valid) {
                toastFail('Ít nhất một dòng phải có cặp Trọng và Chỉ tiêu giao lớn hơn 0.')
                return;
            }

            let params = {};
            if (!id) {
                const items = data?.rows.map(row => ({
                    kpi_id: row.itemId,
                    objective_month_item_id: row.groupId,
                    assign_ratio: Number(row.weight) || 0,
                    assign_amount: Number(row.target) || 0,
                    note: row.note || ""
                }));
                if(employee && isFromTeamLead) {
                    params = {
                        "login": userInfo.login,
                        "params": {
                            "data": {
                                "kpi_plan_id": dataList.kpi_plan_id,
                                "employee_id": +employee,
                                "items": items
                            }
                        }
                    }
                } else {
                    params = {
                        "login": userInfo.login,
                        "params": {
                            "data": {
                                "kpi_plan_id": dataList.kpi_plan_id,
                                "items": items
                            }
                        }
                    }
                }
                
            } else {
                const items = data?.rows.map(row => ({
                    item_id: row.itemId,
                    assign_ratio: Number(row.weight) || 0,
                    assign_amount: Number(row.target) || 0,
                    note: row.note || ""
                }));
                params = {
                    "login": userInfo.login,
                    "id": id,
                    "params": {
                        "items_data": items
                    }
                }
            }


            dispatch(createAssignedTargetsAction(params, id, 'draff', false, () => {
                history.push(`${PATH_ROUTE.kpiBoardManagement}`);
            }));
        }
    };

    const onSaveSend = async() => {
        if (tableRef.current && tableRef.current.getData) {
            const data = await tableRef.current.getData();
            if (!data) return;
            const valid = data?.rows.some(row => {
                return (Number(row.weight) > 0 && Number(row.target) > 0); // Kiểm tra ít nhất một dòng thỏa mãn
            });

            if (!valid) {
                toastFail('Ít nhất một dòng phải có cặp Trọng và Chỉ tiêu giao lớn hơn 0.')
                return;
            }
            
            const items = data?.rows.map(row => ({
                kpi_id: row.itemId,
                objective_month_item_id: row.groupId,
                assign_ratio: Number(row.weight) || 0,
                assign_amount: Number(row.target) || 0,
                note: row.note || ""
            }));
            let params = {};
            if(employee && isFromTeamLead) {
                params = {
                    "login": userInfo.login,
                    "params": {
                        "data": {
                            "kpi_plan_id": dataList.kpi_plan_id,
                            "employee_id": +employee,
                            "items": items
                        },
                        "confirm": true
                    }
                }
            } else {
                params = {
                    "login": userInfo.login,
                    "params": {
                        "data": {
                            "kpi_plan_id": dataList.kpi_plan_id,
                            "items": items
                        },
                        "confirm": true
                    }
                }
            }

            dispatch(createAssignedTargetsAction(params, id, 'draff', true, () => {
                isFromTeamLead ? history.push(decodeURIComponent(backUrl)) : history.push(`${PATH_ROUTE.kpiBoardManagement}`);
            }));
        }
    }

    const handleSave = () => {
        const params = {
            "login": userInfo.login,
            "id": id,
        }

        dispatch(createAssignedTargetsAction(params, id, 'submit', true,  () => {
            isFromTeamLead ? history.push(backUrl) : history.push(`${PATH_ROUTE.kpiBoardManagement}`);
        }));
    }
    const onEdit = () => {
        history.push(
            `${PATH_ROUTE.createPersonalKPI}?year=${year}&month=${month}&type=${type}&id=${id}&hook=edit&state=${state}`
        );
    }
    // Breadcrumb
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: "EWH", path: "/home-page" },
                { label: "Bảng giao KPI cá nhân", path: PATH_ROUTE.kpiBoardManagement },
                { label: `${title}`, path: "" },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch, title]);
    return (
        <MainLayout>
            <Box className='create-personal-kpi'>
                <Header month={month} year={year} version={dataParent?.version} dataParent={dataParent} title={title} isDetail={isDetail} />

                <Typography
                    style={{
                        fontSize: 16,
                        fontWeight: 600,
                        color: '#151515',
                        marginBottom: '8px',
                    }}
                >
                    Khai báo bảng giao
                </Typography>

                <Box className='wrap-rounded'>
                    <DeclareDeliveryTable dataParent={dataParent} dataList={dataList} id={id} isDetail={isDetail} ref={tableRef} />

                    <Footer hook={hook} onSaveDraff={handleSaveDraff} isDetail={isDetail} state={state} onSave={handleSave} onEdit={onEdit} onSaveSend={onSaveSend} />
                </Box>
            </Box>
        </MainLayout>
    );
}
