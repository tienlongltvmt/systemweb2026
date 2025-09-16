import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';

export default function FilterVersions(props) {
    const { onSearch, isDetail } = props;
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const currentYear = new Date().getFullYear();
    const [planningYear, setPlanningYear] = useState({
        value: currentYear.toString(),
        label: currentYear.toString(),
    });
    const [oldVersion, setOldVersion] = useState([]);
    const [codeVersion, setCodeVersion] = useState([]);

    // Fake danh sách năm từ 2020 đến năm hiện tại + 5
    const yearsOptions = Array.from({ length: currentYear - 2020 + 6 }, (_, i) => ({
        value: (2020 + i).toString(),
        label: (2020 + i).toString(),
    }));

    // Hàm xử lý search khi có thay đổi
    const handleSearch = () => {
        const searchParams = {
            planningYear: planningYear,
            oldVersion: oldVersion,
            codeVersion: codeVersion
        };

        console.log('FilterVersions search params:', searchParams);
        onSearch && onSearch(searchParams);
    };

    // Hàm xử lý khi thay đổi planningYear
    const handleYearsExperienceChange = (selectedOption) => {
        setPlanningYear(selectedOption);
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
                        <SelectFieldSearch
                            name='planningYear'
                            error=''
                            control={control}
                            label='Năm kế hoạch'
                            value={planningYear}
                            setValue={handleYearsExperienceChange}
                            dataOption={yearsOptions}
                            labelMarginBottom={12}
                        />

                        <SelectFieldSearch
                            name='oldVersion'
                            error=''
                            control={control}
                            label='Version cũ'
                            placeholder='Chọn version'
                            value={oldVersion}
                            setValue={handleOldVersionChange}
                            dataOption={[]}
                            labelMarginBottom={12}
                        />

                        <InputSearchComponent
                            name='codeVersion'
                            error=''
                            control={control}
                            title='Mã version'
                            value={codeVersion}
                            setValue={setCodeVersion}
                            dataOption={[]}
                            labelMarginBottom={12}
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
