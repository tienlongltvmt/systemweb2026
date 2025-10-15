import React, { useEffect, useState, useCallback } from 'react';
import { Box, Typography } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import Header from './Header';

import './index.scss';

export default function CreatePersonalKPI() {
    return (
        <MainLayout>
            <Box className='create-personal-kpi'>
                <Header 
                    title='Thêm mới bảng giao KPI' 
                />
            </Box>
        </MainLayout>
    );
}