import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { statusMember } from '@constants/options';
import BoxStatus from '@helpers/BoxStatus';

export default function Header(props) {
    const { value, version, month, year, oldVersion, state } = props;
    const {
        formState: {},
        control,
    } = useForm({
        resolver: yupResolver(),
    });

    const { title } = props;
    const [tableType, setTableType] = useState(statusMember.find(opt => opt.key === value));

    const defaultPlanningDate = month && year 
    ? new Date(year, month - 1, 1)   // month - 1 vì JS Date tính tháng từ 0
    : new Date();

    return (
        <Box className='page-header' mb={3}>
            <Box style={{
                marginBottom: '22px',
            }}>
                <Typography
                    component={'h1'}
                    style={{
                        fontSize: '24px',
                        fontWeight: 600,
                        color: '#151515',
                        lineHeight: '1.2',
                        marginBottom: 0
                    }}
                >
                    {title}
                </Typography>
                {state !== 'draft' && <BoxStatus status={state} style={{ marginTop: '6px' }}/>}
            </Box>

            <Box className='zone-filter'>
                <Box flex={1}>
                    <SelectFieldSearch
                        isDisable
                        value={tableType}
                        name='tableType'
                        error={''}
                        control={control}
                        label='Loại bảng giao'
                        placeholder='Chọn loại bảng giao'
                        dataOption={statusMember}
                        handleChange={setTableType}
                        labelMarginBottom={8}
                    />
                </Box>

                <Box flex={1}>
                    <DatePickerHelper
                        disabled
                        title='Kỳ lập bảng giao'
                        control={control}
                        name='planning'
                        error=''
                        placeholder='MM/YYYY'
                        FormatDateConfig='MM/YYYY'
                        labelMarginBottom={8}
                        defaultValue={defaultPlanningDate}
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
                </Box>

                <Box flex={1} width={350}>
                    <TextFieldDefault
                        title='Version sao chép'
                        control={control}
                        name='copyVersion'
                        defaultValue={oldVersion}
                        labelMarginBottom={12}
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
                        disabled
                    />
                </Box>

                <Box flex={1} width={350}>
                    <TextFieldDefault
                        title='Mã version'
                        control={control}
                        name='versionCode'
                        defaultValue={version}
                        labelMarginBottom={12}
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
                        disabled
                    />
                </Box>
            </Box>
        </Box>
    );
}
