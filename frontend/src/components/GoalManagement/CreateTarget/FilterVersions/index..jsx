import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePickerHelper } from '@helpers/';

import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';

export default function FilterVersions(props) {
    const { onSearch, isDetail, yearlyGoal, disabled } = props;
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const fallbackYear = new Date().getFullYear();
    const currentYear = yearlyGoal ? Number(yearlyGoal) : fallbackYear;
    const [oldVersion, setOldVersion] = useState([]);
    const [codeVersion, setCodeVersion] = useState([]);

    // Hàm xử lý search khi có thay đổi
    const handleSearch = () => {
        const searchParams = {
            oldVersion: oldVersion,
            codeVersion: codeVersion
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

    return (
        <Box className='filter-versions'>
            {
                isDetail ? (
                    <Box className='wrapper-filter'>
                        <Box display={'flex'} flexDirection={'column'} style={{gap: 2}}>
                            <Typography style={{color: '#151515'}}>Năm kế hoạch</Typography>
                            <Typography style={{color: '#151515', fontSize: 16, fontWeight: 500}}>2025</Typography>
                        </Box>

                        <Box display={'flex'} flexDirection={'column'} style={{gap: 2}}>
                            <Typography style={{color: '#151515'}}>Version</Typography>
                            <Typography style={{color: '#151515', fontSize: 16, fontWeight: 500}}>Version 001</Typography>
                        </Box>

                        <Box display={'flex'} flexDirection={'column'} style={{gap: 2}}>
                            <Typography style={{color: '#151515'}}>
                                Mã version
                                <span style={{color: '#EE0000'}}> *</span>
                            </Typography>
                            <Typography style={{color: '#151515', fontSize: 16, fontWeight: 500}}>MT.2025.09.001</Typography>
                        </Box>
                    </Box>
                ) : (
                    <Box className='wrapper-filter'>
                        <DatePickerHelper
                            title='Năm kế hoạch'
                            control={control}
                            name='planningYear'
                            error=''
                            disabled={disabled}
                            FormatDateConfig="YYYY"
                            labelMarginBottom={8}
                            defaultValue={new Date(currentYear, 0, 1)}
                            onlyYearPicker
                            handleChangeDate={handlePlanningYearChange}
                            isShowIcon={true}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: '8px',
                                paddingLeft: '12px'
                            }}
                            styleTitle={{
                                fontWeight: 500,
                                color: '#151515',
                                lineHeight: 1.5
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
                    </Box>
                )
            }

        </Box>
    );
}
