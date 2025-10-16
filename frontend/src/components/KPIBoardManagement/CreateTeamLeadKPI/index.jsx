import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Footer from './Footer';
import DeclareDeliveryTable from './DeclareDeliveryTable';
import { getUserInfoAruze } from '@commons/storage';
import './index.scss';
import { useDispatch, useSelector } from 'react-redux';
import { getDetailKpiRecord } from '@services/actions/teamleaderKpiAction';

export default function CreateTeamLeadKPI() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
        const planList = useSelector((state) => state?.teamLeader?.planList);
    

    useEffect(()=>{
        getDetailRecord();
    },[]);

    const getDetailRecord = ()=>{
        const params = {
            login: userInfo.login,
            id: 24,
        };
         dispatch(getDetailKpiRecord({params}));
    };

    return (
        <MainLayout>
            <Box className='create-teamlead-kpi'>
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
                    <DeclareDeliveryTable />

                    <Footer />
                </Box>
            </Box>
        </MainLayout>
    );
}
