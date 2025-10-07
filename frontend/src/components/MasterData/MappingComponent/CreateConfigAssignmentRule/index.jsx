import React, { useEffect, useRef } from 'react';
import { useDispatch } from 'react-redux';

import { Box, Typography } from '@material-ui/core';

import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';

import MainLayout from '@commons/MainLayout';
import GeneralInformation from './GeneralInformation';
import AdditionalInformation from './AdditionalInformation';
import Footer from './Footer';

import './index.scss';

export default function CreateConfigAssignmentRule() {
    const dispatch = useDispatch();

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Định mức - Quy tắc giao việc', path: PATH_ROUTE.mapping },
                { label: 'Khai báo', path: PATH_ROUTE.createMapping },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    const generalRef = useRef(null);
    const additionalRef = useRef(null);

    const handleSaveForm = () => {
        const generalValues = generalRef.current?.getValues?.() || {};
        const additionalValues = additionalRef.current?.getValues?.() || {};
        console.log('GeneralInformation:', generalValues);
        console.log('AdditionalInformation:', additionalValues);
    }

    return (
        <MainLayout>
            <Typography 
                component={'h1'}
                style={{
                    color: '#151515',
                    fontWeight: 600,
                    fontSize: '24px',
                    marginBottom: 40
                }}
            >
                Khai báo Định mức - Quy tắc giao việc
            </Typography>

            <Box className='layout-ctrl'>
                <GeneralInformation ref={generalRef} />

                <AdditionalInformation ref={additionalRef} />
            </Box>

            <Footer handleSave={handleSaveForm} />
        </MainLayout>
    );
}
