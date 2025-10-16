import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import DeclareDeliveryTable from './DeclareDeliveryTable';
import Footer from './Footer';

import './index.scss';

export default function CreatePersonalKPI() {
    const tableRef = useRef(null);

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
                    <DeclareDeliveryTable ref={tableRef} />

                    <Footer onSave={handleSave} />
                </Box>
            </Box>
        </MainLayout>
    );
}
