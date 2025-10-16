import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useLocation } from "react-router-dom";
import { getUserInfoAruze } from "@commons/storage";
import { useDispatch, useSelector } from "react-redux";

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import DeclareDeliveryTable from './DeclareDeliveryTable';
import Footer from './Footer';
import { 
    getKpiListAction, 
    deleteKpiAction, 
    createAssignmentTableAction,
    getDetailKpiAction
} from "@services/actions/kpiList";

import './index.scss';

export default function CreatePersonalKPI() {
    const tableRef = useRef(null);
    const location = useLocation();
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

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
    const [dataList, setDataList] = useState([]);
    const [dataParent, setDataParent] = useState({
            year,
            month,
            type,
            id,
            version,
            oldVersion,
            state,
            hook
        });

    const isVersionMode = hook === "version";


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


    useEffect(() => {
            handleContinueProcessing();
    }, []); 

    const handleSave = () => {
        if (tableRef.current && tableRef.current.getData) {
            const data = tableRef.current.getData();
            console.log('data>>>:', data);
        }
    };
    return (
        <MainLayout>
            <Box className='create-personal-kpi'>
                <Header title='Thêm mới bảng giao KPI' />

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
                    <DeclareDeliveryTable dataParent={dataParent} dataList={dataList} ref={tableRef} />

                    <Footer onSave={handleSave} />
                </Box>
            </Box>
        </MainLayout>
    );
}
