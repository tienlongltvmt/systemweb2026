import React, { memo, useEffect, useState } from 'react';
import { Box, Grid, Typography, Button } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { convertDataListDescription, convertDataListDetail } from '@constants/shared';
import { useSelector } from 'react-redux';
import { convertProperty } from '@commons/utils';
import icons from '@assets/icon';
import { useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useTranslation } from 'react-i18next';
import TextFieldUrgencyReason from '../TextFieldUrgencyReason';

const Submit = (props) => {
    const classes = useStyles();
    const {
        handleChangeFilterProfile,
        errors,
        control,
        getValues,
        onChangeSearch,
        isSearching,
        id,
        isDisabled,
        dataCreateProfile,
        setValue,
        typePage,
        getDeadLineRequest,
    } = props;

    const { t } = useTranslation();
    // check typePage shwo edit list impact vs urgency
    const location = useLocation();
    const pathname = location?.pathname?.split('/')[1];
    const handleCheckTypePage = (type, pathname) => {
        if (type !== 'schedule') return !isDisabled && id;
        if (pathname === PATH_ROUTE.listScheduleRequest) return true;
        if (pathname === PATH_ROUTE.editSchedule) return true;
    };
    const isNotReadyEdit = handleCheckTypePage(typePage, pathname);

    const [activeImpact, setActiveImpact] = useState('1');
    const [activeUrgency, setActiveUrgency] = useState('1');
    const detailWork = useSelector((state) => state?.work?.dataWorkDetailNewV2);
    // const detailWorkStatus = useSelector((state) => state?.work.dataWorkDetail?.user_id_status);
    // const dataSearch = useSelector((state) => state.search.dataSearch);
    // const statusSearch = useSelector((state) => state.search.status);
    // list phòng ban
    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    // const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
    // const listConvertDataSearchDepartment =
    //     !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
    //         ? convertDataListDescription(dataSearch)
    //         : listConvertDepartment;
    // list chủ trì
    const listUserDepartment = useSelector((state) => state.department.dataListUser);
    const listConvertUserDepartment = !_.isEmpty(listUserDepartment)
        ? convertDataListDetail(listUserDepartment, true)
        : [];
    // const listConvertDataSearchPersonnelSUser =
    //     !_.isEmpty(dataSearch) && statusSearch.isSearchUser
    //         ? convertDataListDetail(dataSearch, true)
    //         : listConvertUserDepartment;

    //list ưu tiên
    // const listUrgencyConfig = useSelector((state) => state.config.dataUrgencyConfig);

    // const listUrgencyConvert = convertProperty(listUrgencyConfig, 'urgency');
    // list quan trọng
    const listImpactConfig = useSelector((state) => state.config.dataImpactConfig);
    // const listImpactCovert = convertProperty(listImpactConfig, 'impact');

    const handleUrgency = (index, item) => {
        console.log('item, ', item);
        if (isNotReadyEdit) return;
        setActiveUrgency(item?.value);
        handleChangeFilterProfile('default_urgency', item);
        setValue('isShowReasonUrgency', false);
        setValue('urgency_reason', '');
        if (item?.id === 4) {
            setValue('isShowReasonUrgency', true);
        }
        // Fix bug #5984 Để trống dealine để user tự nhập
        // getDeadLineRequest({
        //   default_urgency:item?.value,
        //   department_id:getValues()?.department_id?.id
        // })
    };

    const handleImpact = (index, item) => {
        console.log('item, ', item);

        if (isNotReadyEdit) return;
        setActiveImpact(item?.value);
        handleChangeFilterProfile('default_impact', item);

        setValue('isShowPasswordDocument', false);
        setValue('password_document', '');
        if (item?.id === 3) {
            setValue('isShowPasswordDocument', true);
        }
    };

    useEffect(() => {
        if (detailWork?.DATA?.DATA) return handleSetValueDetail(detailWork?.DATA?.DATA);
    }, [detailWork]);
    const handleSetValueDetail = (dataSource) => {
        const impactId = dataSource?.default_impact.find((val) => val.active === true).code;
        const urgencyId = dataSource?.default_urgency.find((val) => val.active === true).code;

        setActiveImpact(impactId ? impactId : '1');
        setActiveUrgency(urgencyId ? urgencyId : '1');
        if (Number(urgencyId) === 2) {
            setValue('isShowReasonUrgency', true);
            setValue('urgency_reason', dataSource?.urgency_reason);
        }
    };

    const listDefaultUrgency = [
        {
            id: 1,
            value: '1',
            label: 'Mức độ ưu tiên - Thấp',
        },
        {
            id: 2,
            value: '2',
            label: 'Mức độ ưu tiên - Thường',
        },
        {
            id: 3,
            value: '3',
            label: 'Mức độ ưu tiên - Cao',
        },
        {
            id: 4,
            value: '4',
            label: 'Mức độ ưu tiên - Rất cao',
        },
    ];
    const listDefaultImpact = [
        {
            id: 1,
            value: '1',
            label: 'Mức độ quan trọng - Thông thường',
        },
        {
            id: 2,
            value: '2',
            label: 'Mức độ quan trọng - Quan trọng',
        },
        {
            id: 3,
            value: '3',
            label: 'Mức độ quan trọng - Rất quan trọng',
        },
    ];

    return (
        <Box className={classes.root}>
            <Typography
                style={{
                    fontWeight: 600,
                    fontSize: '20px',
                    lineHeight: '140%',
                    letterSpacing: '0px',
                    color: '#151515',
                }}
            >
                {t('thong_tin_bo_sung_cms')}
            </Typography>
            <Grid className={classes.listGroup}>
                <Typography className={classes.title}>{t('muc_do_uu_tien')}</Typography>
                <Grid xs={12} className={classes.gridGroup}>
                    <Box className={classes.group}>
                        {listDefaultUrgency?.length > 0 &&
                            listDefaultUrgency.map((item, index) => {
                                const active = item?.value === activeUrgency;
                                const styleActive = {
                                    background: '#ffffff',
                                    color: '#005FAF',
                                    border: '1px solid #005FAF',
                                };

                                return (
                                    <Button
                                        disabled={isNotReadyEdit}
                                        key={`urgency-${index}`}
                                        variant='contained'
                                        className={classes.Button}
                                        style={
                                            active
                                                ? styleActive
                                                : {
                                                      background: '#ffffff',
                                                      border: '1px solid #E3E3E3',
                                                  }
                                        }
                                        onClick={() => handleUrgency(index, item)}
                                    >
                                        {active && <img src={icons.iconAccept} alt='' />}
                                        {item?.label && item?.label.split('-')?.length > 1
                                            ? item.label.split('-')[1]
                                            : ''}
                                    </Button>
                                );
                            })}
                    </Box>
                    {getValues().isShowReasonUrgency && (
                        <TextFieldUrgencyReason
                            style={{ marginTop: '12px' }}
                            control={control}
                            handleOnChange={() => {}}
                            textDefault={getValues().urgency_reason}
                            error={errors}
                            title={t('ly_do_uu_tien_rat_cao')}
                            placeholder={t('nhap_ly_do_uu_tien_rat_cao')}
                        />
                    )}
                </Grid>
                <Grid xs={12} className={classes.gridGroup} style={{ marginTop: '24px' }}>
                    <Typography className={classes.title}>{t('muc_do_quan_trong')}</Typography>
                    <Box className={classes.group}>
                        {listDefaultImpact?.length > 0 &&
                            listDefaultImpact.map((item, index) => {
                                const active = item?.value === activeImpact;
                                const styleActive = {
                                    background: '#ffffff',
                                    color: '#005FAF',
                                    border: '1px solid #005FAF',
                                };

                                return (
                                    <Button
                                        disabled={isNotReadyEdit}
                                        key={`impact-${index}`}
                                        variant='contained'
                                        className={classes.Button}
                                        style={
                                            active
                                                ? styleActive
                                                : {
                                                      background: '#ffffff',
                                                      border: '1px solid #E3E3E3',
                                                  }
                                        }
                                        onClick={() => handleImpact(index, item)}
                                    >
                                        {active && <img src={icons.iconAccept} alt='' />}
                                        {item?.label && item.label.split('-')?.length > 1
                                            ? item.label.split('-')[1]
                                            : ''}
                                    </Button>
                                );
                            })}
                    </Box>

                    {getValues().isShowPasswordDocument && (
                        <TextFieldUrgencyReason
                            style={{ marginTop: '12px' }}
                            control={control}
                            handleOnChange={() => {}}
                            textDefault={getValues().password_document}
                            error={errors}
                            title={t('mat_khau_mo_tai_lieu')}
                            isRequire={false}
                            isShowMaxLength={false}
                            name='password_document'
                            placeholder={t('nhap_mat_khau_mo_tai_lieu')}
                        />
                    )}
                </Grid>
            </Grid>
        </Box>
    );
};

export default memo(Submit);
