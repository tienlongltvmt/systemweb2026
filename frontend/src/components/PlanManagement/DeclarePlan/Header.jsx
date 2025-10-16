import React, { useEffect } from 'react';
import { Box, Button, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';
import BoxStatus from '@helpers/BoxStatus';
import { icons } from '@assets/index';
import { useSelector } from 'react-redux';
import { COMPONENT_TYPE } from '../constant';
import { convertMonthYearToDate } from '../helper';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function Header(props) {
    const {  componentType, isReadOnly } = props;
    const detailData = useSelector((state) => state?.planList?.detailData);

    const {
        formState: { errors },
        control,
        setValue,
        getValues,
        clearErrors,
    } = useForm({
        resolver: yupResolver(),
    });

    useEffect(() => {
        if (detailData) {
            setValue(
                'planning',
                convertMonthYearToDate(Number(detailData?.month), Number(detailData?.year))
            );
            setValue('oldVersion', detailData?.version);
            setValue(
                'cloneVersion',
                // componentType === COMPONENT_TYPE.CLONE ? detailData?.old_version_id?.version : ''
                detailData?.old_version_id?.version
            );
            setValue('boxStatus', detailData?.state);
        }
    }, [detailData, componentType]);

    const getHeaderTitle = () => {
        return isReadOnly
            ? `Kế hoạch công việc tháng ${detailData?.month || ''}, ${detailData?.year || ''}`
            : 'Khai báo kế hoạch công việc';
    };


    return (
        <Box className='header-area'>
            <Box style={{ marginBottom: '22px' }}>
                <Typography component={'h1'} className='header-title'>
                    {getHeaderTitle()}
                </Typography>

                <Box style={{ display: 'flex', gap: 16,  }}>
                    <BoxStatus status={getValues('boxStatus')} />

                    {detailData?.request_id?.id > 0 && (
                        <Box display="flex" alignItems="center">
                            <Typography
                                style={{ color: '#151515', fontWeight: 400, marginRight: 4 }}
                            >
                                Mã tờ trình:
                            </Typography>
                            <Typography
                                style={{
                                    color: '#005FAF',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                }}
                                onClick={() => window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${detailData?.request_id?.id}`, '_blank')}
                            >
                                {detailData?.request_id?.name}
                            </Typography>
                        </Box>
                    )}
                </Box>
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
                        defaultValue={getValues('planning')}
                        disabled={true}
                    />

                    <TextFieldDefault
                        title='Version đã sao chép'
                        control={control}
                        name='cloneVersion'
                        defaultValue={getValues('cloneVersion')}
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

                    <TextFieldDefault
                        title='Mã version'
                        control={control}
                        name='oldVersion'
                        defaultValue={getValues('oldVersion')}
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
                        disabled
                    />
                </Box>

                <Box className='flex-btn'>
                    {/* BA confirm ẩn tạm đi vì chưa define chức năng */}
                    {/* <Button className='btn-elm'>
                        <img src={icons?.widget4} alt='widget' />
                    </Button>

                    <Button className='btn-elm'>Xem chart</Button> */}
                </Box>
            </Box>
        </Box>
    );
}
