import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { Box, Typography } from '@material-ui/core';

import { statusTarget } from '@constants/options';

// Fake options cho đơn vị
const unitOptions = [
    { id: 1, value: 'unit1', label: 'Đơn vị 1', key: 'unit1' },
    { id: 2, value: 'unit2', label: 'Đơn vị 2', key: 'unit2' },
    { id: 3, value: 'unit3', label: 'Đơn vị 3', key: 'unit3' },
    { id: 4, value: 'unit4', label: 'Đơn vị 4', key: 'unit4' },
];

import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { DatePickerHelper } from '@helpers/';

export default function FilterPlan(props) {
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const { handleSearch, searchParams, setSearchParams } = props;

    // Handler search kế hoạch
    const onChangeTextSearch = (val) => {
        setSearchParams(prev => ({
            ...prev,
            searchText: val,
        }));
    };

    // Handler cho đơn vị
    const onChangeUnit = (val) => {
        setSearchParams(prev => ({
            ...prev,
            unit: val,
        }));
    };

    // Handler cho trạng thái
    const onChangeStatus = (val) => {
        setSearchParams(prev => ({
            ...prev,
            status: val,
        }));
    };

    // Handler cho kỳ khai báo
    const onChangePlanning = (date) => {
        setSearchParams(prev => ({
            ...prev,
            planning: date,
        }));
    };

    // Hàm xử lý tìm kiếm
    const handleSearchClick = () => {
        // Gọi hàm handleSearch từ parent component
        handleSearch(searchParams);
    };

    return (
        <Box
            showFooter={true}
            className='filter-plan-ctrl'
        >
            <Box className='group-input'>
                <InputSearchComponent
                    name='contentSearch'
                    error=''
                    control={control}
                    title='Từ khoá tìm kiếm'
                    placeholder='Từ khoá tìm kiếm'
                    value={searchParams.searchText}
                    handleOnChange={onChangeTextSearch}
                    labelMarginBottom={12}
                />

                <DatePickerHelper
                    title='Kỳ khai báo'
                    control={control}
                    name='planning'
                    error=''
                    placeholder='Chọn kỳ khai báo'
                    FormatDateConfig='MM/YYYY'
                    labelMarginBottom={12}
                    defaultValue={searchParams.planning}
                    onlyMonthPicker
                    isShowIcon={true}
                    handleChangeDate={onChangePlanning}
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
                    name='unit'
                    error=''
                    control={control}
                    label='Đơn vị'
                    placeholder='Tất cả'
                    value={searchParams.unit}
                    dataOption={unitOptions}
                    labelMarginBottom={12}
                    handleChange={onChangeUnit}
                />

                <SelectFieldSearch
                    name='status'
                    error=''
                    control={control}
                    label='Trạng thái'
                    placeholder='Tất cả'
                    value={searchParams.status}
                    dataOption={statusTarget}
                    labelMarginBottom={12}
                    handleChange={onChangeStatus}
                />
            </Box>
            
            <ButtonContainer
                onClick={handleSearchClick}
                styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                style={{
                    backgroundColor: '#669FCF',
                    borderRadius: '50px',
                    padding: '9.5px 0',
                    height: 'auto',
                    width: '109px',
                    alignSelf: 'end',
                }}
                title='Tìm kiếm'
            />
        </Box>
    )
}