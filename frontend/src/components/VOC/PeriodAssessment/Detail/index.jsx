import ButtonContainer from '@commons/Button/ButtonContainer';
import StateVOC from '@commons/share/StateVOC';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import { Box, Checkbox, CircularProgress, FormControlLabel, Typography } from '@material-ui/core';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';

const DetailPeriod = (props) => {
    const { id } = useParams();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const [reload, setReload] = useState(true);
    const [dataDetail, setDataDetail] = useState(null);
    const { t } = useTranslation();
    const [isSubAssessment, setIsSubAssetssment] = useState(true);
    const state = dataDetail?.state;
    const fetchData = () => {
        setLoading(true);
        const param = {
            login: userInfo.login,
            params: {
                period_id: +id,
            },
        };
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.ass_period/get_detail_period`, param)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res?.data?.result?.DATA;
                    setDataDetail(data);
                    setIsSubAssetssment(data?.view_sub_assessment);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };
    useEffect(() => {
        if (reload) {
            setReload(false);
            fetchData();
        }
    }, [reload]);

    const cancelRating = () => {
        const param = {
            login: userInfo.login,
            params: {
                period_id: +id,
            },
        };
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.ass_period/api_action_cancel`, param)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    setReload(true);
                    toastSuccess(res?.data?.result?.MESSAGE || t('thao_tac_thanh_cong'));
                } else {
                    toastFail(res?.data?.result?.MESSAGE || t('thao_tac_khong_thanh_cong'));
                }
            })
            .catch(() => toastFail(t('thao_tac_khong_thanh_cong')))
            .finally(() => {});
    };

    const startSettingRating = () => {
        const param = {
            login: userInfo.login,
            params: {
                period_id: +id,
            },
        };
        axiosBodyToAPI(
            'POST',
            `${API_END_POINT}/v2/common/voc.ass_period/api_action_setting`,
            param
        )
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    setReload(true);
                    toastSuccess(res?.data?.result?.MESSAGE || t('thao_tac_thanh_cong'));
                } else {
                    toastFail(res?.data?.result?.MESSAGE || t('thao_tac_khong_thanh_cong'));
                }
            })
            .catch(() => toastFail(t('thao_tac_khong_thanh_cong')))
            .finally(() => {});
    };

    const startRating = () => {
        const param = {
            login: userInfo.login,
            params: {
                period_id: +id,
            },
        };
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.ass_period/api_action_run`, param)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    setReload(true);
                    toastSuccess(res?.data?.result?.MESSAGE || t('thao_tac_thanh_cong'));
                } else {
                    toastFail(res?.data?.result?.MESSAGE || t('thao_tac_khong_thanh_cong'));
                }
            })
            .catch(() => toastFail(t('thao_tac_khong_thanh_cong')))
            .finally(() => {});
    };

    const closeRating = () => {
        const param = {
            login: userInfo.login,
            params: {
                period_id: +id,
            },
        };
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.ass_period/api_action_close`, param)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    setReload(true);
                    toastSuccess(res?.data?.result?.MESSAGE || t('thao_tac_thanh_cong'));
                } else {
                    toastFail(res?.data?.result?.MESSAGE || t('thao_tac_khong_thanh_cong'));
                }
            })
            .catch(() => toastFail(t('thao_tac_khong_thanh_cong')))
            .finally(() => {});
    };

    const onChangeSubAssessment = (e) => setIsSubAssetssment(!isSubAssessment);
    return (
        <Box height='100vh' width='100%' bgcolor='#E5E5E5'>
            {loading ? (
                <div
                    style={{
                        height: '100vh',
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                    }}
                >
                    <CircularProgress />
                </div>
            ) : (
                <>
                    <Box height='calc(100vh - 150px)' style={{ width: '100%', marginTop: 90 }}>
                        <Box borderRadius='10px' bgcolor='#ffffff' p={3} m={3}>
                            <Box display='flex' justifyContent='space-between'>
                                <Typography
                                    style={{
                                        fontFamily: 'Roboto',
                                        fontSize: 14,
                                        fontWeight: 700,
                                        color: '#343434',
                                        textTransform: 'uppercase',
                                    }}
                                >
                                    {t('thong_tin_chung')}
                                </Typography>
                                <StateVOC state={state?.value} text={state?.string} />
                            </Box>
                            <Box display='flex'>
                                <Box style={{ flex: '1 1 15%' }}>
                                    <Typography
                                        style={{
                                            fontFamily: 'Roboto',
                                            fontSize: 14,
                                            color: '#343434',
                                            fontWeight: 400,
                                        }}
                                    >
                                        {t('ma_ky')}:
                                    </Typography>
                                </Box>
                                <Box style={{ flex: '1 1 30%' }}>
                                    <Typography
                                        style={{
                                            fontFamily: 'Roboto',
                                            fontSize: 14,
                                            color: '#222222',
                                            fontWeight: 500,
                                        }}
                                    >
                                        {dataDetail?.code}
                                    </Typography>
                                </Box>
                                <Box style={{ flex: '1 1 15%' }}>
                                    <Typography
                                        style={{
                                            fontFamily: 'Roboto',
                                            fontSize: 14,
                                            color: '#343434',
                                            fontWeight: 400,
                                        }}
                                    >
                                        {t('thoi_gian_bat_dau')}:
                                    </Typography>
                                </Box>
                                <Box style={{ flex: '1 1 30%' }}>
                                    <Typography
                                        style={{
                                            fontFamily: 'Roboto',
                                            fontSize: 14,
                                            color: '#222222',
                                            fontWeight: 500,
                                        }}
                                    >
                                        {moment(dataDetail?.date_from).format('MM/YYYY')}
                                    </Typography>
                                </Box>
                            </Box>
                            <Box display='flex'>
                                <Box style={{ flex: '1 1 15%' }}>
                                    <Typography
                                        style={{
                                            fontFamily: 'Roboto',
                                            fontSize: 14,
                                            color: '#343434',
                                            fontWeight: 400,
                                        }}
                                    >
                                        {t('ten_ky')}:
                                    </Typography>
                                </Box>
                                <Box style={{ flex: '1 1 30%' }}>
                                    <Typography
                                        style={{
                                            fontFamily: 'Roboto',
                                            fontSize: 14,
                                            color: '#222222',
                                            fontWeight: 500,
                                        }}
                                    >
                                        {dataDetail?.name}
                                    </Typography>
                                </Box>
                                <Box style={{ flex: '1 1 15%' }}>
                                    <Typography
                                        style={{
                                            fontFamily: 'Roboto',
                                            fontSize: 14,
                                            color: '#343434',
                                            fontWeight: 400,
                                        }}
                                    >
                                        {t('thoi_gian_ket_thuc')}:
                                    </Typography>
                                </Box>
                                <Box style={{ flex: '1 1 30%' }}>
                                    <Typography
                                        style={{
                                            fontFamily: 'Roboto',
                                            fontSize: 14,
                                            color: '#222222',
                                            fontWeight: 500,
                                        }}
                                    >
                                        {moment(dataDetail?.date_to).format('MM/YYYY')}
                                    </Typography>
                                </Box>
                                <Box display='flex'>
                                    <Box width='100%'>
                                        <FormControlLabel
                                            onChange={(e) => onChangeSubAssessment(e)}
                                            control={<Checkbox disabled />}
                                            name='view_sub_assessment'
                                            label={'Xem phiếu phụ'}
                                            checked={isSubAssessment ? true : false}
                                        />
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    </Box>
                    <Box
                        bgcolor={
                            state?.value === 'new' ||
                            state?.value === 'setting' ||
                            state?.value === 'in_progress'
                                ? '#ffffff'
                                : '#E5E5E5'
                        }
                        height='60px'
                        style={{ width: '100%' }}
                        pr={3}
                        py={1}
                    >
                        <Box
                            display='flex'
                            justifyContent='flex-end'
                            style={{ gap: 16, paddingTop: 5 }}
                        >
                            {(state?.value === 'new' || state?.value === 'setting') && (
                                <ButtonContainer
                                    onClick={cancelRating}
                                    style={{
                                        backgroundColor: '#F9D4CC',
                                        width: 'fit-content',
                                        color: '#343434',
                                        fontWeight: 500,
                                        fontSize: '14px',
                                        height: 36,
                                    }}
                                    title={t('huy_ky_danh_gia')}
                                />
                            )}
                            {state?.value === 'new' && (
                                <ButtonContainer
                                    onClick={startSettingRating}
                                    style={{
                                        backgroundColor: '#007FFF',
                                        width: 'fit-content',
                                        color: '#343434',
                                        fontWeight: 500,
                                        fontSize: '14px',
                                        height: 36,
                                    }}
                                    title={t('bat_dau_thiet_lap')}
                                />
                            )}
                            {state?.value === 'setting' && (
                                <ButtonContainer
                                    onClick={startRating}
                                    style={{
                                        backgroundColor: '#007FFF',
                                        width: 'fit-content',
                                        color: '#343434',
                                        fontWeight: 500,
                                        fontSize: '14px',
                                        height: 36,
                                    }}
                                    title={t('bat_dau_danh_gia')}
                                />
                            )}
                            {state?.value === 'in_progress' && (
                                <ButtonContainer
                                    onClick={closeRating}
                                    style={{
                                        backgroundColor: '#007FFF',
                                        width: 'fit-content',
                                        color: '#343434',
                                        fontWeight: 500,
                                        fontSize: '14px',
                                        height: 36,
                                    }}
                                    title={t('dong_ky_danh_gia')}
                                />
                            )}
                        </Box>
                    </Box>
                </>
            )}
        </Box>
    );
};

export default DetailPeriod;
