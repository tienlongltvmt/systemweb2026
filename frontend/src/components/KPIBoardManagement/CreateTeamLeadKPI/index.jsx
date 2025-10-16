import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Footer from './Footer';
import DeclareDeliveryTable from './DeclareDeliveryTable';

import './index.scss';

export default function CreateTeamLeadKPI() {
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
