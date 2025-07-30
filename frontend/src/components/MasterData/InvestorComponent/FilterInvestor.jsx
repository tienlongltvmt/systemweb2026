import ButtonContainer from "@commons/Button/ButtonContainer";
import InputSearchComponent from "@commons/InputSearchComponent";
import { RangeDateCustomize } from "@commons/RangeDateSelect";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';

const listOptionAction = [
  {
    value: 'all',
    label: 'Tất cả',
  },
  {
    value: 'true',
    label: 'Hiệu lực',
  },
  {
    value: 'false',
    label: 'Hết hiệu lực',
  },
];

const listTypeAction = [
    {id:'1',value:'all',label:'Tất cả'},
    {id:'2',value:true,label:'Là tổng thầu'},
    {id:'3',value:false,label:'Không là tổng thầu'}
]

const FilterInvestor = props => {
    const { handSearch, setFilterCondition } = props;
    const classes = useStyles();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    //fitler
    const [contentSearch, setContentSearch] = useState('');
    const [contractor, setContractor] = useState('');
    const [active, setActive] = useState({
      value: 'true',
      label: 'Hiệu lực',
    });
    const [syncDate, setSyncDate] = useState([]);

    useEffect(() => {
        const condition = {
            keyword: contentSearch ? contentSearch : undefined,
            active: active?.value === 'true' ? true : active?.value === 'false' ? false : undefined,
            last_sync_systemz_date: syncDate && syncDate.length > 0 ? syncDate.map(val => val.format('YYYY-MM-DD')) : undefined,
            is_contractor:contractor?.value === 'all' ? undefined : contractor?.value
        }
        setFilterCondition(condition);
    }, [active, contentSearch, syncDate,contractor])

    ////////////////////////////////////////

    return (
        <Box>
            <Grid container className={classes.container}>
                <Box width={220}>
                    <SelectFieldSearch
                        name={'active'}
                        placeholder="Trạng thái hiệu lực"
                        label="Trạng thái"
                        control={control}
                        error=''
                        dataOption={listOptionAction}
                        value={active}
                        setValue={setActive}
                        isClearable={false}
                    />
                </Box>
                <Box width={220}>
                    <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>Ngày đồng bộ</Typography>
                    <RangeDateCustomize
                        value={syncDate}
                        onChange={setSyncDate}
                        placeHolder='Chọn ngày đồng bộ'
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name={'is_contactor'}
                        placeholder="Chọn loại"
                        label="Loại"
                        control={control}
                        error=''
                        dataOption={listTypeAction}
                        value={contractor}
                        setValue={setContractor}
                        isClearable={false}
                    />
                </Box>
                {/* Hết điều kiện lọc */}
                <Box width={220}>
                    <InputSearchComponent
                        name='contentSearch'
                        error=''
                        control={control}
                        title='Nhập nội dung tìm kiếm'
                        placeholder='Nhập nội dung tìm kiếm'
                        value={contentSearch}
                        setValue={setContentSearch}
                        dataOption={[]}
                        handleSearch={handSearch}
                    />
                </Box>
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

export default FilterInvestor;