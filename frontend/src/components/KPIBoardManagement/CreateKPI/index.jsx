import React, { useEffect, useRef, useState } from 'react';
import { Box } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import ZoneLeft from './ZoneLeft';
import ZoneRight from './ZoneRight';
import Footer from './Footer';

import './index.scss';

export default function CreateKPI() {
    return (
        <MainLayout>
            <Box className='wrap-create-kpi'>
                <Header />

                <Box className='wrap-rounded rounded'>
                    <Box className='wrap-drag-drop'>
                        <ZoneLeft />

                        <ZoneRight />
                    </Box>
                    
                    <Footer />
                </Box>
            </Box>
        </MainLayout>
    );
}
