import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import SelectFieldSearch from '@commons/SelectFieldSearch';
import { DatePickerHelper, TextFieldDefault } from '@helpers/index';
import { RangeDatePicker } from '@commons/ReangeDatePicker';

export default function CreateJobEvaluation(props) {
    const { title } = props;

    const {
        formState: {},
        control,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {},
    });

    return (
        <Box className='page-header'>
            <Typography component={'h1'} className='page-header-title'>
                {title}
            </Typography>

            <Box className='page-header-content'>
                <Box flex={1}>
                    <SelectFieldSearch
                        name='typeOfReview'
                        error=''
                        control={control}
                        label='Loại đánh giá'
                        placeholder='Tất cả'
                        dataOption={[{ value: '1', label: 'Tất cả' }]}
                        labelMarginBottom={8}
                        defaultValue={''}
                    />
                </Box>

                <Box flex={1}>
                    <DatePickerHelper
                        title='Tháng mục tiêu'
                        control={control}
                        name='planning'
                        error=''
                        placeholder='MM/YYYY'
                        FormatDateConfig='MM/YYYY'
                        labelMarginBottom={8}
                        onlyMonthPicker
                        isShowIcon={true}
                        minDate={new Date()}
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
                        defaultValue={''}
                    />
                </Box>

                <Box flex={1}>
                    <SelectFieldSearch
                        name='evaluationPeriod'
                        error=''
                        control={control}
                        label='Kỳ đánh giá'
                        placeholder='Tất cả'
                        dataOption={[{ value: '1', label: 'Tất cả' }]}
                        labelMarginBottom={8}
                        defaultValue={''}
                    />
                </Box>

                <Box flex={1}>
                    <RangeDatePicker
                        defaultValue={''}
                        placeHolder='dd/mm/yyyy - dd/mm/yyyy'
                        labelMarginBottom={8}
                        title='Thời gian đánh giá'
                        error={''}
                    />
                </Box>

                <Box flex={1}>
                    <TextFieldDefault
                        title='Mã version'
                        control={control}
                        name='targetVersion'
                        defaultValue={''}
                        labelMarginBottom={8}
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                        error={''}
                    />
                </Box>
            </Box>
        </Box>
    );
}
