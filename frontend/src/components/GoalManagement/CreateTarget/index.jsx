import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import FilterVersions from './FilterVersions/index.';
import MainCreate from './MainCreate'

import './index.scss';

export default function CreateTarget() {
    // Hàm xử lý search từ FilterVersions
    const handleFilterSearch = (searchParams) => {
        console.log('CreateTarget received search params:', searchParams);
    };

    // Hàm xử lý các sự kiện từ MainCreate
    const handleAddNewTarget = (newTarget) => {
        console.log('CreateTarget - Add new target:', newTarget);
    };

    const handleEditTarget = (targetId) => {
        console.log('CreateTarget - Edit target:', targetId);
    };

    const handleDeleteTarget = (targetId) => {
        console.log('CreateTarget - Delete target:', targetId);
    };

    const handleApplicableMonth = (targetId) => {
        console.log('CreateTarget - Apply month:', targetId);
    };

    const handleSearchFunction = (searchValue) => {
        console.log('CreateTarget - Search function:', searchValue);
    };

    const handleSearchTargetYearly = (searchValue) => {
        console.log('CreateTarget - Search target yearly:', searchValue);
    };

    return (
        <MainLayout>
            <h1 
                className='page-title'
            >
                Khai báo mục tiêu
            </h1>

            <FilterVersions
                onSearch={handleFilterSearch}
            />

            <MainCreate
                onAddNewTarget={handleAddNewTarget}
                onEditTarget={handleEditTarget}
                onDeleteTarget={handleDeleteTarget}
                onApplicableMonth={handleApplicableMonth}
                onSearchFunction={handleSearchFunction}
                onSearchTargetYearly={handleSearchTargetYearly}
            />
        </MainLayout>
    )
}