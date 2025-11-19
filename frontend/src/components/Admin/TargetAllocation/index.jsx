import React, {} from 'react';
import { Box } from "@material-ui/core";

import MainLayout from "@commons/MainLayout";
import Header from './Header';
import Filter from './Filter';
import TableTargetAllocation from './TableTargetAllocation';
import Footer from './Footer';

import './index.scss';

export default function TargetAllocation() {
    return (
        <MainLayout>
            <Box className='target-allocation'>
                <Header title="Phân bổ chỉ tiêu" />

                <Filter />

                <Box className='wrap-content'>
                    <Box className='wrap-table'>
                        <TableTargetAllocation />

                        <Footer />
                    </Box>
                </Box>
            </Box>
        </MainLayout>
    )
}