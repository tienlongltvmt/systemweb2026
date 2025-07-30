import React, { memo, useEffect, useState } from 'react';
import { Box, Grid, Typography, Button } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { convertDataListDescription, convertDataListDetail } from '@constants/shared';
import { useSelector } from 'react-redux';
import { convertProperty } from '@commons/utils';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';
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
        dataClone,
        handleChangeUrgency,
    } = props;
    const { t } = useTranslation();
    const [activeImpact, setActiveImpact] = useState('1');
    const [activeUrgency, setActiveUrgency] = useState('1');
    const dataCloneWork = useSelector((state) => state?.work?.dataCloneWork);
    const detailWork = useSelector((state) => state?.work?.dataWorkDetailContent);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const statusSearch = useSelector((state) => state.search.status);
    // list phòng ban
    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    const listConvertDepartment = listDepartment && convertDataListDescription(listDepartment);
    const listConvertDataSearchDepartment =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listConvertDepartment;
    // list chủ trì
    const listUserDepartment = useSelector((state) => state.department.dataListUser);
    const listConvertUserDepartment = !_.isEmpty(listUserDepartment)
        ? convertDataListDetail(listUserDepartment, true)
        : [];
    const listConvertDataSearchPersonnelSUser =
        !_.isEmpty(dataSearch) && statusSearch.isSearchUser
            ? convertDataListDetail(dataSearch, true)
            : listConvertUserDepartment;

    //list ưu tiên
    const listUrgencyConfig = useSelector((state) => state.config.dataUrgencyConfig);

    const listUrgencyConvert = convertProperty(listUrgencyConfig, 'urgency');
    // list quan trọng
    const listImpactConfig = useSelector((state) => state.config.dataImpactConfig);
    const listImpactCovert = convertProperty(listImpactConfig, 'impact');

    const handleUrgency = (index, item) => {
        if (!isDisabled && id) return;
        setActiveUrgency(item?.value);
        setValue('default_urgency', item);
        handleChangeUrgency(item?.value);
        setValue('isShowReasonUrgency', false);
        setValue('urgency_reason', '');
        if (item?.id === 2) {
            setValue('isShowReasonUrgency', true);
        }
    };

    const handleImpact = (index, item) => {
        if (!isDisabled && id) return;
        setActiveImpact(item?.value);
        setValue('default_impact', item);
    };

    useEffect(() => {
        setValue('default_impact', {
            id: 1,
            value: '1',
            label: 'muc_do_quan_trong_thong_thuong',
        });
        setValue('default_urgency', {
            id: 1,
            value: '1',
            label: 'binh_thuong',
        });
    }, [dataCreateProfile]);

    useEffect(() => {
        if (dataClone) {
            setActiveImpact(dataClone?.default_impact?.value);
            setActiveUrgency(dataClone?.default_urgency?.value);
        }
    }, [dataClone]);

    // const handleSetValueDetail = (data) =>{
    // setActiveImpact(data?.default_impact ? data?.default_impact : '1')
    // setActiveUrgency(data?.default_urgency ? data?.default_urgency : '1')
    // }
    return (
        <>
            {getValues('service_id') && getValues('type_id') && (
                <Box className={classes.root}>
                    <Grid item container className={classes.listGroup}>
                        <Grid md={4} xs={12} className={classes.gridGroup}>
                            <Typography className={classes.title}>{t('muc_do_uu_tien')}</Typography>
                            <Box className={classes.group}>
                                {Array.isArray(listUrgencyConvert) &&
                                    listUrgencyConvert.length > 0 &&
                                    listUrgencyConvert.map((item, index) => {
                                        const active = item?.value === activeUrgency;
                                        const styleActive = {
                                            background: 'rgba(109, 160, 255, 0.2)',
                                            color: '#2068F6',
                                        };
                                        return (
                                            <Button
                                                disabled={!isDisabled && id}
                                                key={`urgency-${index}`}
                                                variant="contained"
                                                className={classes.Button}
                                                style={active ? styleActive : {}}
                                                onClick={() => handleUrgency(index, item)}
                                            >
                                                {active && <img src={icons.iconAccept} alt="" />}
                                                {item?.label && item?.label.split('-')?.length > 1
                                                    ? item.label.split('-')[1]
                                                    : ''}
                                            </Button>
                                        );
                                    })}
                            </Box>
                        </Grid>
                        <Grid md={8} xs={12} className={classes.gridGroup}>
                            <Typography className={classes.title}>
                                {t('muc_do_quan_trong')}
                            </Typography>
                            <Box className={classes.group}>
                                {Array.isArray(listImpactCovert) &&
                                    listImpactCovert.length > 0 &&
                                    listImpactCovert.map((item, index) => {
                                        const active = item?.value === activeImpact;
                                        const styleActive = {
                                            background: 'rgba(109, 160, 255, 0.2)',
                                            color: '#2068F6',
                                        };

                                        return (
                                            <Button
                                                disabled={!isDisabled && id}
                                                key={`impact-${index}`}
                                                variant="contained"
                                                className={classes.Button}
                                                style={active ? styleActive : {}}
                                                onClick={() => handleImpact(index, item)}
                                            >
                                                {active && <img src={icons.iconAccept} alt="" />}
                                                {item?.label && item.label.split('-')?.length > 1
                                                    ? item.label.split('-')[1]
                                                    : ''}
                                            </Button>
                                        );
                                    })}
                            </Box>
                        </Grid>
                    </Grid>
                </Box>
            )}
        </>
    );
};

export default memo(Submit);
