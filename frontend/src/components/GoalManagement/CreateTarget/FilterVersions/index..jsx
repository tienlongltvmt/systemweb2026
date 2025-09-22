import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePickerHelper } from '@helpers/';

import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { useSelector } from 'react-redux';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';

export default function FilterVersions(props) {
    const { onSearch, isDetail, yearlyGoal, disabled, componentType } = props;
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const targetObjectCaseAdd = useSelector((state) => state.targetList?.targetObjectCaseAdd);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const cloneData = useSelector((state) => state?.targetList?.cloneData);

    const fallbackYear = new Date().getFullYear();
    const currentYear = yearlyGoal ? Number(yearlyGoal) : fallbackYear;
    const [oldVersion, setOldVersion] = useState([]);
    const [codeVersion, setCodeVersion] = useState([]);

    useEffect(() => {
        if (componentType === COMPONENT_TYPE.CREATE) {
            setCodeVersion(targetObjectCaseAdd?.version);
            return;
        }
        if ([COMPONENT_TYPE.EDIT, COMPONENT_TYPE.DETAIL].includes(componentType)) {
            setCodeVersion(detailData?.version);
            return;
        }
        if (componentType === COMPONENT_TYPE.COPPY) {
            setCodeVersion(cloneData?.version);
            return;
        }
    }, [targetObjectCaseAdd, detailData]);

    // Hàm xử lý search khi có thay đổi
    const handleSearch = () => {
        const searchParams = {
            oldVersion: oldVersion,
            codeVersion: codeVersion,
        };

        console.log('FilterVersions search params:', searchParams);
        onSearch && onSearch(searchParams);
    };

    const handlePlanningYearChange = (date) => {
        const year = date instanceof Date ? date.getFullYear() : undefined;
        console.log('Selected planningYear:', year, date);
        handleSearch();
    };

    // Hàm xử lý khi thay đổi oldVersion
    const handleOldVersionChange = (selectedOption) => {
        setOldVersion(selectedOption);
        handleSearch();
    };

    const getYearPlan = () => {
        if (componentType === COMPONENT_TYPE.COPPY) {
            return cloneData?.year || '';
        }
        if (componentType === COMPONENT_TYPE.CREATE) {
            return targetObjectCaseAdd?.year || '';
        }
        if (componentType === COMPONENT_TYPE.DETAIL) {
            return detailData?.year || '';
        }
    };

    return (
        <Box className='filter-versions'>
            <Box className='wrapper-filter'>
                <Box display={'flex'} flexDirection={'column'} style={{ gap: 2 }}>
                    <Typography style={{ color: '#151515' }}>Năm kế hoạch</Typography>
                    <Typography style={{ color: '#151515', fontSize: 16, fontWeight: 500 }}>
                        {getYearPlan()}
                    </Typography>
                </Box>

                <Box display={'flex'} flexDirection={'column'} style={{ gap: 2 }}>
                    <Typography style={{ color: '#151515' }}>Version sao chép</Typography>
                    <Typography style={{ color: '#151515', fontSize: 16, fontWeight: 500 }}>
                        {cloneData?.old_version_id?.version || ''}
                    </Typography>
                </Box>

                <Box display={'flex'} flexDirection={'column'} style={{ gap: 2 }}>
                    <Typography style={{ color: '#151515' }}>
                        Mã version
                        <span style={{ color: '#EE0000' }}> *</span>
                    </Typography>
                    <Typography style={{ color: '#151515', fontSize: 16, fontWeight: 500 }}>
                        {codeVersion}
                    </Typography>
                </Box>
            </Box>

            {/* <Box className='wrapper-filter'>
                    <DatePickerHelper
                        title='Năm kế hoạch'
                        control={control}
                        name='planningYear'
                        error=''
                        disabled={disabled}
                        FormatDateConfig='YYYY'
                        labelMarginBottom={8}
                        defaultValue={new Date(currentYear, 0, 1)}
                        onlyYearPicker
                        handleChangeDate={handlePlanningYearChange}
                        isShowIcon={true}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: '8px',
                            paddingLeft: '12px',
                        }}
                        styleTitle={{
                            fontWeight: 500,
                            color: '#151515',
                            lineHeight: 1.5,
                        }}
                    />

                    <SelectFieldSearch
                        name='oldVersion'
                        error=''
                        control={control}
                        label='Version cũ'
                        placeholder='Chọn version'
                        isDisable={disabled}
                        value={oldVersion}
                        setValue={handleOldVersionChange}
                        dataOption={[]}
                        labelMarginBottom={8}
                    />

                    <InputSearchComponent
                        name='codeVersion'
                        error=''
                        control={control}
                        title='Mã version'
                        value={codeVersion}
                        setValue={setCodeVersion}
                        dataOption={[]}
                        labelMarginBottom={8}
                        disabled
                        require
                        showSearchIcon={false}
                    />
                </Box> */}
        </Box>
    );
}
