import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Pagecontent from './Pagecontent';
import Footer from './Footer';

import './index.scss';

export default function CreateJobEvaluation() {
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
