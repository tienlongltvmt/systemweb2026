import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useDispatch } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Pagecontent from './Pagecontent';
import Footer from './Footer';

import './index.scss';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function CreateJobEvaluation() {
    const dispatch = useDispatch();
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Đánh giá công việc', path: PATH_ROUTE.jobEvaluation },
                { label: 'Xem chi tiết', path: PATH_ROUTE.createJobEvaluation },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    return (
        <MainLayout>
            <Box className='create-job-evaluation'>
                <Header title='Tạo mới đánh giá công việc' />

                <Box className='wrap-bgr'>
                    <Pagecontent />

                    <Footer />
                </Box>
            </Box>
        </MainLayout>
    );
}
