import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataListDescription } from '@constants/shared';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';

const FilterList = (props) => {
    const { handSearch, setFilterCondition } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    //fitler
    const [assessmentPeriod, setAssessmentPeriod] = useState('');
    const [targetDepartment, setTargetDeparment] = useState('');
    const [department, setDepartment] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [listAssessmentPeriod, setListAssessmentPeriod] = useState([]);
    const [listTargetDepartment, setListTargetDepartment] = useState([]);

    useEffect(() => {
        const condition = {
            target_department_id: targetDepartment ? targetDepartment.value : undefined,
            response_department_id: department ? department.value : undefined,
            period_id: assessmentPeriod ? assessmentPeriod.id : undefined,
        };
        setFilterCondition(condition);
    }, [targetDepartment, assessmentPeriod, department]);

    const getDepartment = (inputValue) => {
        const paramLevel = {
            data: {
                login: userInfo.login,
                limit: 100,
                page: 1,
                params: {
                    filter_conditions: {
                        key_word: inputValue ? inputValue : undefined,
                    },
                },
            },
            key: 'hr.department',
            method: 'get_list',
        };
        commonApi(paramLevel)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (result.RESULT === 'SUCCESS') {
                    setDepartments(convertDataListDescription(DATA?.records));
                    setListTargetDepartment(convertDataListDescription(DATA?.records));
                }
            })
            .finally(() => {});
    };

    const getAssetPeriod = (inputValue) => {
        const paramPeriod = {
            data: {
                login: userInfo.login,
                limit: 100,
                page: 1,
                params: {
                    filter_conditions: {
                        keyword: inputValue ? inputValue : undefined,
                    },
                },
            },
            key: 'voc.ass_period',
            method: 'get_list',
        };
        commonApi(paramPeriod)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    const temp = DATA?.records.map((item) => ({
                        id: item.id,
                        value: item.id,
                        label: item.name,
                    }));
                    setListAssessmentPeriod(temp);
                }
            })
            .finally(() => {});
    };

    // Lấy thông tin
    useEffect(() => {
        //lấy thông tin kỳ đánh giá
        getAssetPeriod();
        //lấy thông tin đơn vị đánh giá, đơn vị được đánh giá
        getDepartment();
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'assessmentPeriod') {
            getAssetPeriod(inputValue);
        }
        if (fieldName === 'deparment' || fieldName === 'target_department') {
            getDepartment(inputValue);
        }
    };

    ////////////////////////////////////////

    return (
        <Box>
            <Grid container className={classes.container}>
                <Box width={220}>
                    <SelectFieldSearch
                        name="assessmentPeriod"
                        error=""
                        control={control}
                        label={t('ky_danh_gia')}
                        placeholder={t('chon_ky')}
                        value={assessmentPeriod}
                        setValue={setAssessmentPeriod}
                        dataOption={listAssessmentPeriod}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name="deparment"
                        error=""
                        control={control}
                        label={t('don_vi_danh_gia')}
                        placeholder={t('don_vi_danh_gia')}
                        value={department}
                        setValue={setDepartment}
                        dataOption={departments}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name="target_department"
                        error=""
                        control={control}
                        label={t('don_vi_duoc_danh_gia')}
                        placeholder={t('don_vi_duoc_danh_gia')}
                        value={targetDepartment}
                        setValue={setTargetDeparment}
                        dataOption={listTargetDepartment}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>
                {/* Hết điều kiện lọc */}
                <Box style={{ paddingTop: '20px' }}>
                    <ButtonContainer
                        onClick={handSearch}
                        style={{
                            backgroundColor: 'rgb(247, 194, 69)',
                            width: 150,
                            color: 'rgb(255, 255, 255)',
                            fontWeight: 500,
                            fontSize: '14px',
                        }}
                        title={t('tim_kiem')}
                    ></ButtonContainer>
                </Box>
            </Grid>
        </Box>
    );
};

export default FilterList;
