import ButtonContainer from "@commons/Button/ButtonContainer";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import { convertDataListDescription } from "@constants/shared";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import { commonApi } from "@services/apis/common";
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';

const FilterList = props => {
    const { handSearch, setFilterCondition } = props;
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
    const [assessmentPeriod, setAssessmentPeriod] = useState('');
    const [groupRanking, setGroupRanking] = useState('');
    const [listAssessmentPeriod, setListAssessmentPeriod] = useState([]);
    const [listGroupRanking, setListGroupRanking] = useState([]);

    useEffect(() => {
        const condition = {
            group_id: groupRanking ? groupRanking.value : undefined,
            period_id: assessmentPeriod ? assessmentPeriod.id : undefined,
        }
        setFilterCondition(condition);
    }, [groupRanking, assessmentPeriod])

    const getGroupRanking = (inputValue) => {
        const paramGroupRanking = {
            data:{
                login: userInfo.login,  
                params: {
                    limit: 20,
                    page: 1,
                    filter_conditions: {
                        group_type: "ranking",
                        keyword: inputValue ? inputValue: undefined,
                    }
                }
            },    
            key:"voc.group",
            method:"get_list",
        }
        commonApi(paramGroupRanking).then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA  } = result
            if(result.RESULT === 'SUCCESS'){
                const temp = DATA?.records.map((item) => ({
                    id: item.id,
                    value: item.id,
                    label: item.name
                }))
                setListGroupRanking(temp);
            }
        }).finally(()=>{})
    }

    const getAssetPeriod = (inputValue) => {
        const paramPeriod = {
            data:{
                login: userInfo.login,
                limit: 100,
                page: 1,
                params: {
                    filter_conditions:{
                        keyword: inputValue ? inputValue: undefined
                    }
                }
            },    
            key:"voc.ass_period",
            method:"get_list",
        }
        commonApi(paramPeriod).then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                const temp = DATA?.records.map((item) => ({
                    id: item.id,
                    value: item.id,
                    label: item.name
                }))
                setListAssessmentPeriod(temp)
            }
        }).finally(()=>{})
    }

    // Lấy thông tin 
    useEffect(() => {
        //lấy thông tin kỳ đánh giá
        getAssetPeriod();
        //lấy thông tin đơn vị được đánh giá
        getGroupRanking();
    }, [])

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'assessmentPeriod') {
            getAssetPeriod(inputValue);
        }
        if (fieldName === 'deparment' || fieldName === 'target_department') {
            getGroupRanking(inputValue);
        }
    }

    ////////////////////////////////////////

    return (
        <Box>
            <Grid container className={classes.container}>

                <Box width={220}>
                    <SelectFieldSearch
                        name='assessmentPeriod'
                        error=''
                        control={control}
                        label='Kỳ đánh giá'
                        placeholder='Chọn kỳ'
                        value={assessmentPeriod}
                        setValue={setAssessmentPeriod}
                        dataOption={listAssessmentPeriod}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name='target_department'
                        error=''
                        control={control}
                        label='Nhóm xếp hạng'
                        placeholder='Nhóm xếp hạng'
                        value={groupRanking}
                        setValue={setGroupRanking}
                        dataOption={listGroupRanking}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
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

export default FilterList;