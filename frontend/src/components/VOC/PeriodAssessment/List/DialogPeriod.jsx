import ButtonContainer from '@commons/Button/ButtonContainer';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import TextFieldDefault from '@commons/TextFieldDefault';
import { toastFail, toastSuccess } from '@commons/utils';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, Checkbox, FormControlLabel } from '@material-ui/core';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';
import moment from 'moment';
import { ppid } from 'process';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';

import * as Yup from 'yup';

const validate = Yup.object().shape({
    code: Yup.string().typeError('nhap_ma_ky').required('nhap_ma_ky'),
    name: Yup.string().typeError('nhap_ten_ky').required('nhap_ten_ky'),
    start_time: Yup.date().typeError('chon_thoi_gian_bat_dau').required('chon_thoi_gian_bat_dau'),
    end_time: Yup.date().typeError('chon_thoi_gian_ket_thuc').required('chon_thoi_gian_ket_thuc'),
});

const DialogPeriod = (props) => {
    const { open, setOpen, setReload, title, dataEdit } = props;
    const { t } = useTranslation();
    const Content = () => {
        const {
            formState: { errors },
            handleSubmit,
            setValue,
            control,
        } = useForm({
            resolver: yupResolver(validate),
        });
        const userInfo = getUserInfoAruze();
        const [code, setCode] = useState('');
        const [name, setName] = useState('');
        const [startDate, setStartDate] = useState('');
        const [endDate, setEndDate] = useState('');
        const [createType, setCreateType] = useState('');
        const [isSubAssessment, setIsSubAssetssment] = useState(true);

        useEffect(() => {
            if (dataEdit) {
                if (dataEdit?.code) {
                    setValue('code', false);
                    setCode(dataEdit?.code);
                }
                if (dataEdit?.name) {
                    setValue('name', false);
                    setName(dataEdit?.name);
                }
                if (dataEdit?.date_from) {
                    setValue('start_time', new Date(dataEdit?.date_from));
                    setStartDate(new Date(dataEdit?.date_from));
                }
                if (dataEdit?.date_to) {
                    setValue('end_time', new Date(dataEdit?.date_to));
                    setEndDate(new Date(dataEdit?.date_to));
                }
                setIsSubAssetssment(dataEdit?.view_sub_assessment);
            }
        }, [dataEdit]);

        const handleAction = (e) => {
            if (dataEdit) {
                // Cập nhật
                const param = {
                    login: userInfo.login,
                    id: dataEdit?.id,
                    params: {
                        data: {
                            name,
                            code,
                            sequence: dataEdit?.sequence,
                            date_from: startDate ? moment(startDate).format('YYYY-MM') : undefined,
                            date_to: endDate ? moment(endDate).format('YYYY-MM') : undefined,
                            view_sub_assessment: isSubAssessment,
                        },
                    },
                };
                axiosBodyToAPI(
                    'POST',
                    `${API_END_POINT}/v2/common/voc.ass_period/update_assessment_period`,
                    param
                )
                    .then((res) => {
                        if (res?.data?.result?.RESULT === 'SUCCESS') {
                            toastSuccess(res?.data?.result?.MESSAGE || t('chinh_sua_thanh_cong'));
                            setReload(true);
                            setOpen(false);
                        } else {
                            toastFail(
                                res?.data?.result?.MESSAGE || t('chinh_sua_khong_thanh_cong')
                            );
                        }
                    })
                    .catch(() => toastFail(t('chinh_sua_khong_thanh_cong')))
                    .finally(() => {});
            } else {
                //Tạo mới
                if (createType === 'new') {
                    const param = {
                        login: userInfo.login,
                        params: {
                            data: {
                                name,
                                code,
                                date_from: startDate
                                    ? moment(startDate).format('YYYY-MM')
                                    : undefined,
                                date_to: endDate ? moment(endDate).format('YYYY-MM') : undefined,
                                view_sub_assessment: isSubAssessment,
                            },
                        },
                    };
                    axiosBodyToAPI(
                        'POST',
                        `${API_END_POINT}/v2/common/voc.ass_period/create_periods`,
                        param
                    )
                        .then((res) => {
                            if (res?.data?.result?.RESULT === 'SUCCESS') {
                                toastSuccess(res?.data?.result?.MESSAGE || t('tao_moi_thanh_cong'));
                                setReload(true);
                                setOpen(false);
                            } else {
                                toastFail(
                                    res?.data?.result?.MESSAGE || t('tao_moi_khong_thanh_cong')
                                );
                            }
                        })
                        .catch(() => t('tao_moi_khong_thanh_cong'))
                        .finally(() => {});
                } else {
                    const param = {
                        login: userInfo.login,
                        params: {
                            data: {
                                name,
                                code,
                                date_from: startDate
                                    ? moment(startDate).format('YYYY-MM')
                                    : undefined,
                                date_to: endDate ? moment(endDate).format('YYYY-MM') : undefined,
                                view_sub_assessment: isSubAssessment,
                            },
                        },
                    };
                    axiosBodyToAPI(
                        'POST',
                        `${API_END_POINT}/v2/common/voc.ass_period/create_periods`,
                        param
                    )
                        .then((res) => {
                            if (res?.data?.result?.RESULT === 'SUCCESS') {
                                const id = res?.data?.result?.DATA;
                                const paramSetting = {
                                    login: userInfo.login,
                                    params: {
                                        period_id: id,
                                    },
                                };
                                axiosBodyToAPI(
                                    'POST',
                                    `${API_END_POINT}/v2/common/voc.ass_period/api_action_setting`,
                                    paramSetting
                                )
                                    .then((res) => {
                                        if (res?.data?.result?.RESULT === 'SUCCESS') {
                                            setReload(true);
                                            setOpen(false);
                                            toastSuccess(
                                                res?.data?.result?.MESSAGE ||
                                                    t('thiet_lap_thanh_cong')
                                            );
                                        } else {
                                            toastFail(
                                                res?.data?.result?.MESSAGE ||
                                                    t('thiet_lap_khong_thanh_cong')
                                            );
                                        }
                                    })
                                    .catch(() => toastFail(t('thiet_lap_khong_thanh_cong')))
                                    .finally(() => {});
                            } else {
                                toastFail(
                                    res?.data?.result?.MESSAGE || t('thiet_lap_khong_thanh_cong')
                                );
                            }
                        })
                        .catch(() => toastFail(t('thiet_lap_khong_thanh_cong')))
                        .finally(() => {});
                }
            }
        };

        const onChangeSubAssessment = (e) => {
            setIsSubAssetssment(!isSubAssessment);
        };

        return (
            <form
                autoComplete='off'
                role='presentation'
                onSubmit={handleSubmit && handleSubmit(handleAction)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
            >
                <Box height='270px' width='600px'>
                    <Box
                        height='250px'
                        style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                    >
                        <Box width='100%'>
                            <TextFieldDefault
                                require
                                name='code'
                                error={_.get(errors, 'code', '')}
                                control={control}
                                title={t('ma_ky')}
                                placeholder={t('nhap_ma_ky')}
                                value={code}
                                setValue={setCode}
                            />
                        </Box>
                        <Box width='100%'>
                            <TextFieldDefault
                                require
                                name='name'
                                error={_.get(errors, 'name', '')}
                                control={control}
                                title={t('ten_ky')}
                                placeholder={t('nhap_ten_ky')}
                                value={name}
                                setValue={setName}
                            />
                        </Box>
                        <Box width='100%' display='flex' style={{ gap: 16 }}>
                            <Box width='50%'>
                                <TextFieldDatePicker
                                    calendarPosition='top-left'
                                    require
                                    requireSignal
                                    onlyMonthPicker
                                    id='start_time'
                                    title={t('thoi_gian_bat_dau')}
                                    placeholder='MM/YYYY'
                                    control={control}
                                    FormatDateConfig='MM/YYYY'
                                    setValue={setStartDate}
                                    name='start_time'
                                    error={_.get(errors, 'start_time', '')}
                                    selectTimeStamp
                                    value={startDate}
                                    minDate={new Date()}
                                    maxDate={endDate ? endDate : undefined}
                                />
                            </Box>
                            <Box width='50%'>
                                <TextFieldDatePicker
                                    calendarPosition='top-right'
                                    require
                                    requireSignal
                                    onlyMonthPicker
                                    id='end_time'
                                    title={t('thoi_gian_ket_thuc')}
                                    placeholder='MM/YYYY'
                                    control={control}
                                    FormatDateConfig='MM/YYYY'
                                    setValue={setEndDate}
                                    name='end_time'
                                    error={_.get(errors, 'end_time', '')}
                                    selectTimeStamp
                                    value={endDate}
                                    minDate={startDate ? startDate : new Date()}
                                />
                            </Box>
                        </Box>
                        <Box width='100%'>
                            <FormControlLabel
                                onChange={(e) => onChangeSubAssessment(e)}
                                control={<Checkbox />}
                                name='view_sub_assessment'
                                label={'Xem phiếu phụ'}
                                checked={isSubAssessment ? true : false}
                            />
                        </Box>
                    </Box>
                    <Box display='flex' justifyContent='flex-end' style={{ gap: 16 }}>
                        <ButtonContainer
                            onClick={() => setOpen(false)}
                            style={{
                                backgroundColor: '#D6D6D6',
                                width: 80,
                                color: '#343434',
                                fontWeight: 500,
                                fontSize: '14px',
                                height: 36,
                            }}
                            title={t('huy_bo')}
                        />
                        {dataEdit && (
                            <Button
                                style={{
                                    backgroundColor: '#D6D6D6',
                                    width: 80,
                                    color: '#343434',
                                    fontWeight: 500,
                                    fontSize: '14px',
                                    height: 36,
                                    borderRadius: 10,
                                }}
                                type='submit'
                            >
                                {t('cap_nhat')}
                            </Button>
                        )}
                        {!dataEdit && (
                            <Button
                                onClick={() => setCreateType('new')}
                                style={{
                                    backgroundColor: '#D6D6D6',
                                    width: 80,
                                    color: '#343434',
                                    fontWeight: 500,
                                    fontSize: '14px',
                                    height: 36,
                                    borderRadius: 10,
                                }}
                                type='submit'
                            >
                                {t('luu')}
                            </Button>
                        )}
                        {!dataEdit && (
                            <Button
                                onClick={() => setCreateType('setting')}
                                style={{
                                    backgroundColor: '#007FFF',
                                    width: 135,
                                    color: '#343434',
                                    fontWeight: 500,
                                    fontSize: '14px',
                                    height: 36,
                                    borderRadius: 10,
                                }}
                                type='submit'
                            >
                                {t('bat_dau_thiet_lap')}
                            </Button>
                        )}
                    </Box>
                </Box>
            </form>
        );
    };
    return <CustomizedDialogs open={open} setOpen={setOpen} title={title} content={<Content />} />;
};

export default DialogPeriod;
