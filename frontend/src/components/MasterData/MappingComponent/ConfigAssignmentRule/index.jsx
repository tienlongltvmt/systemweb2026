import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import FilterArea from './FilterArea';

import './index.scss';


export default function ConfigAssignmentRule() {

    const [searchParams, setSearchParams] = useState({
        unit: '',
        cnnv: '',
        workType: '',
        state: '',
        prefix: '',
    });

    return (
        <MainLayout showFooter>
            <FilterArea searchParams={searchParams} />
        </MainLayout>
    );
}