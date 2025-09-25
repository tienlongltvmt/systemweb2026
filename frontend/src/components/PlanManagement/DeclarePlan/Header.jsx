import React, { useEffect, useState } from 'react';
import { Box, Button, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';

import { icons } from '@assets/index';
import BoxStatusWork from '@helpers/BoxStatusWork';
import { useSelector } from 'react-redux';
import { COMPONENT_TYPE } from '../constant';
import { toSystemDateStringFromMoment } from '../helper';

export default function Header(props) {
    const { title, isDetail = false, status, componentType } = props;
    const cloneData = useSelector((state) => state?.planList?.cloneData);
    const detailData = useSelector((state) => state?.planList?.detailData);
    console.log('cloneData, ', cloneData);

    const {
        formState: { errors },
        control,
        setValue,
        getValues,
        clearErrors,
    } = useForm({
        resolver: yupResolver(),
    });

    const [localCloneData, setLocalCloneData] = useState(null);

    // Khi cloneData có giá trị => lưu vào localCloneData
    useEffect(() => {
        if (cloneData || detailData) {
            // || targetObjectCaseAdd || dataTargetSubmenu
            if (componentType === COMPONENT_TYPE.COPPY) {
                setLocalCloneData(cloneData);
                setValue(
                    'planning',
                    toSystemDateStringFromMoment(cloneData?.create_date) || new Date()
                );
                setValue('oldVersion', cloneData?.version);
                setValue('cloneVersion', cloneData.old_version_id.version);
            }
            if ([COMPONENT_TYPE.VIEW_DETAIL, COMPONENT_TYPE.EDIT].includes(componentType)) {
                setLocalCloneData(detailData);
                setValue(
                    'planning',
                    toSystemDateStringFromMoment(detailData?.create_date) || new Date()
                );
                setValue('oldVersion', cloneData?.version);
            }
            if (componentType === COMPONENT_TYPE.CREATE) {
                // setLocalCloneData(targetObjectCaseAdd);
            }
            if (componentType === COMPONENT_TYPE.TARGET_SUBMENU) {
                // setLocalCloneData(dataTargetSubmenu);
            }
        }
    }, [cloneData, detailData]); //targetObjectCaseAdd, dataTargetSubmenu

    // create_date
    console.log('localCloneData, ', localCloneData);

    return (
        <Box className='header-area'>
            <Box style={{ marginBottom: '22px' }}>
                <Typography component={'h1'} className='header-title'>
                    {title}
                </Typography>

                {isDetail && <BoxStatusWork status={status} />}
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
                        value={getValues('planning')}
                    />

                    <TextFieldDefault
                        title='Version đã sao chép'
                        control={control}
                        name='cloneVersion'
                        value={getValues('cloneVersion')}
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
                        disabled
                    />

                    {console.log('localCloneData?.version,. ', localCloneData?.version)}

                    <TextFieldDefault
                        title='Mã version 11'
                        control={control}
                        name='oldVersion'
                        value={getValues('oldVersion')}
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
                        // disabled
                    />
                </Box>

                <Box className='flex-btn'>
                    <Button className='btn-elm'>
                        <img src={icons?.widget4} alt='widget' />
                    </Button>

                    <Button className='btn-elm'>Xem chart</Button>
                </Box>
            </Box>
        </Box>
    );
}
