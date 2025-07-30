import icons from "@assets/icon";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList, convertDataListDescription } from "@constants/shared";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import { axiosBodyToAPI } from "@services/axiosServices";
import { API_END_POINT } from "@services/types/apiEndPoint";
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';


const Filter = props => {
    const { setFilterCondition, handSearch } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    //fitler
    const [isSearching, setIsSearching] = useState(false);
    const [valueTextSearchPeriod, setValueTextSearchPeriod] = useState('');
    const [period, setPeriod] = useState('');
    const [periods, setPeriods] = useState([]);
    const [periodOrigins, setPeriodOrigins] = useState([]);
    const [valueTextSearchDepartment, setValueTextSearchDepartment] = useState('');
    const [department, setDepartment] = useState('');
    const [departments, setDepartments] = useState([]);
    const [departmentOrigins, setDepartmentOrigins] = useState([]);

    useEffect(() => {
        const condition = {
            department_id: department ? department?.id : undefined,
            period_id: period ? period?.id : undefined
        }
        setFilterCondition(condition);
    }, [department, period])

    //////////////////////////////////////////// get departments and search////////////////////////////////////////
    const getDepartments = () => {
        const departmentParam = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    key_word: valueTextSearchDepartment
                },
                page: 1,
                limit: 100
            }
        }
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_list`, departmentParam).then(res => {
            if(res?.data?.result?.RESULT === 'SUCCESS') {
                const data = res?.data?.result?.DATA?.records || [];
                const convertData = convertDataListDescription(data);
                setDepartments(convertData);
                setDepartmentOrigins(convertData);
            }
        }).catch(err => console.log(err))
        .finally(() => {
        })
    }

    const getPeriod = () => {
        const periodParam = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    key_word: valueTextSearchPeriod
                },
                page: 1,
                limit: 100
            }
        }
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.ass_period/get_list`, periodParam).then(res => {
            if(res?.data?.result?.RESULT === 'SUCCESS') {
                const data = res?.data?.result?.DATA?.records || [];
                const convertData = convertDataList(data);
                setPeriods(convertData);
                setPeriodOrigins(convertData);
            }
        }).catch(err => console.log(err))
        .finally(() => {
        })
    }

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if(valueTextSearchDepartment) setIsSearching(true);
            else setIsSearching(false);
            if (valueTextSearchDepartment) {
                const departmentParam = {
                    login: userInfo.login,
                    params: {
                        filter_conditions: {
                            key_word: valueTextSearchDepartment
                        },
                        page: 1,
                        limit: 100
                    }
                }
                axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_list`, departmentParam).then(res => {
                    const data = res?.data?.result?.DATA?.records || [];
                    const convertData = convertDataListDescription(data);
                    setDepartments(convertData);
                }).catch(err => console.log(err))
                .finally(() => {
                })
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [valueTextSearchDepartment]);

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if(valueTextSearchPeriod) setIsSearching(true);
            else setIsSearching(false);
            if (valueTextSearchPeriod) {
                const periodParam = {
                    login: userInfo.login,
                    params: {
                        filter_conditions: {
                            key_word: valueTextSearchPeriod
                        },
                        page: 1,
                        limit: 100
                    }
                }
                axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.ass_period/get_list`, periodParam).then(res => {
                    if(res?.data?.result?.RESULT === 'SUCCESS') {
                        const data = res?.data?.result?.DATA?.records || [];
                        const convertData = convertDataList(data);
                        setPeriods(convertData);
                    }
                }).catch(err => console.log(err))
                .finally(() => {
                })
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [valueTextSearchPeriod]);
    ///////////////////////////////////////////////////////////////////////////////////////////////////////////

    useEffect(() => {
        //lấy thông tin ban đầu
        getDepartments();
        getPeriod();
    }, [])

    return (
        <Box>
            <Grid container className={classes.container}>
                <Box display='flex' pt={2}>
                    <ButtonIcon iconSvg={icons.settingIcon} titleTooltip='Lựa chọn tiêu chí'></ButtonIcon>
                    <Typography style={{ fontWeight: 700, fontSize: 14, color: '#3E85F7', marginLeft: 12 }}>Bộ lọc:</Typography>
                </Box>
                
                <Box width={220}>
                    <SelectFieldSearch
                        name='status'
                        error=''
                        control={control}
                        label='Kỳ đánh giá'
                        placeholder='Chọn kỳ đánh giá'
                        value={period}
                        setValue={setPeriod}
                        onChangeSearch={value => setValueTextSearchPeriod(value?.inputValue || '')}
                        dataOption={isSearching ? periods : periodOrigins}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name='department'
                        error=''
                        control={control}
                        label='Đơn vị'
                        placeholder='Chọn đơn vị'
                        value={department}
                        setValue={setDepartment}
                        onChangeSearch={value => setValueTextSearchDepartment(value?.inputValue || '')}
                        dataOption={isSearching ? departments : departmentOrigins}
                    />
                </Box>
                {/* Hết điều kiện lọc */}
                <Box style={{ paddingTop: '20px' }}>
                    <ButtonContainer
                        onClick={handSearch}
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title='Tìm kiếm'></ButtonContainer>
                </Box>
            </Grid>
        </Box>
    )
}

export default Filter;