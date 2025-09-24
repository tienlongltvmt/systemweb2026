import React, { useState } from 'react';
import { Box, Button, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';

import  {icons} from '@assets/index';
import BoxStatusWork from '@helpers/BoxStatusWork';

export default function Header(props) {
    const { title, isDetail=false, status } = props

    const {
        formState: { errors },
        control,
        clearErrors,
    } = useForm({
        resolver: yupResolver(),
    });


    return (
        <Box className='header-area'>
            <Box style={{marginBottom:'22px'}}>
                <Typography component={'h1'} className='header-title'>
                    {title}
                </Typography>

                {isDetail && (
                    <BoxStatusWork status={status} />
                )}
            </Box>

            <Box className='flex-elm'>
                <Box className='flex-input'>
                    <DatePickerHelper
                        title='Kỳ lập kế hoạch'
                        control={control}
                        name='planning'
                        error=''
                        placeholder='MM/YYYY'
                        FormatDateConfig='MM/YYYY'
                        labelMarginBottom={8}
                        defaultValue={''}
                        onlyMonthPicker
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

                    <TextFieldDefault
                        title='Version đã sao chép'
                        control={control}
                        name='oldVersion'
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
                        value={''}
                        disabled
                    />

                    <TextFieldDefault
                        title='Mã version'
                        control={control}
                        name='oldVersion'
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
                        value={''}
                        disabled
                    />

                </Box>

                <Box className='flex-btn'>
                    <Button className='btn-elm'>
                        <img src={icons?.widget4} alt='widget' />
                    </Button>

                    <Button className='btn-elm'>
                        Xem chart
                    </Button>
                </Box>
            </Box>
        </Box>
    )
}