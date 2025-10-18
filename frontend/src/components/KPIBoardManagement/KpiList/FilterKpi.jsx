import React, { useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box } from '@material-ui/core';
import { getUserInfoAruze } from '@commons/storage';
import { statusTarget, statusTargetKPI } from '@constants/options';
import { getUnitListAction } from '@services/actions/kpiList';
import { useDispatch, useSelector } from 'react-redux';
import _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { DatePickerHelper } from '@helpers/';
import { UNIT_TYPE } from '../constant';

export default function FilterKpi(props) {
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const { handleSearch, searchParams, setSearchParams, unitType } = props;
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const unitData = useSelector((state) => state?.kpiList?.unitData);
    const [listDataUnit, setListDataUnit] = useState([]);

    useEffect(() => {
        getDepartments();
    }, []);

    useEffect(() => {
        if (Array.isArray(unitData)) {
            let finalList = [];

            // Nếu unitData < 20 → Lấy thêm từ listDataUnit để đủ tối đa 20 record
            if (unitData.length < 20) {
                const merged = [...unitData, ...listDataUnit];

                // Loại trùng theo id
                const unique = merged.filter(
                    (item, index, self) =>
                        index === self.findIndex((t) => t.id === item.id)
                );

                // Giới hạn tối đa 20 record
                finalList = unique.slice(0, 20);
            } else {
                // Nếu unitData >= 20 → chỉ lấy unitData
                finalList = [...unitData];
            }

            setListDataUnit(finalList);
        }
    }, [unitData]);

    const getDepartments = (textSearch) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: textSearch || '',
                },
                page: 1,
                limit: 20,
            },
        };
        dispatch(getUnitListAction(params));
    };
    // Handler search kế hoạch
    const onChangeTextSearch = (val) => {
        setSearchParams(prev => ({
            ...prev,
            searchText: val,
        }));
    };

    // Handler cho đơn vị
    const onChangeUnit = (val) => {
        setSearchParams(prev => ({
            ...prev,
            unit: val,
        }));
    };

    // Handler cho trạng thái
    const onChangeStatus = (val) => {
        setSearchParams(prev => ({
            ...prev,
            status: val,
        }));
    };

    // Handler cho kỳ khai báo
    const onChangePlanning = (date) => {
        setSearchParams(prev => ({
            ...prev,
            planning: date,
        }));
    };

    // Hàm xử lý tìm kiếm
    const handleSearchClick = () => {
        // Gọi hàm handleSearch từ parent component
        handleSearch(searchParams);
    };

    const onChangeSearchUnit = ({inputValue})=>{
        getDepartments(inputValue);
    }

    return (
        <Box
            showFooter={true}
            className='filter-kpi-ctrl'
        >
            <Box className='group-input'>
                <InputSearchComponent
                    name='contentSearch'
                    error=''
                    control={control}
                    title='Từ khoá tìm kiếm'
                    placeholder='Từ khoá tìm kiếm'
                    value={searchParams.searchText}
                    handleOnChange={onChangeTextSearch}
                    labelMarginBottom={12}
                />

                {unitType !== UNIT_TYPE.DEPARTMENT_HEAD && (
                    <DatePickerHelper
                        preventClear={true}
                        title='Kỳ giao'
                        control={control}
                        name='planning'
                        error=''
                        placeholder='Tất cả'
                        FormatDateConfig="M/YYYY"
                        labelMarginBottom={12}
                        defaultValue={searchParams.planning}
                        onlyMonthPicker
                        isShowIcon={true}
                        disablePast
                        handleChangeDate={onChangePlanning}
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
                    />
                )}
                {unitType !== 'assign-config' && (
                    <SelectFieldSearch
                        name='unit'
                        error=''
                        control={control}
                        label='Đơn vị'
                        placeholder='Tất cả'
                        value={searchParams.unit}
                        dataOption={listDataUnit}
                        labelMarginBottom={12}
                        handleChange={onChangeUnit}
                        onChangeSearch={_.debounce(onChangeSearchUnit, 500)}
                    />
                )}
                

                <SelectFieldSearch
                    name='status'
                    error=''
                    control={control}
                    label='Trạng thái'
                    placeholder='Tất cả'
                    value={searchParams.status}
                    dataOption={unitType === UNIT_TYPE.TEAM_LEAD ? statusTarget : statusTargetKPI}
                    labelMarginBottom={12}
                    handleChange={onChangeStatus}
                />
            </Box>
            
            <ButtonContainer
                onClick={handleSearchClick}
                styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                style={{
                    backgroundColor: '#669FCF',
                    borderRadius: '50px',
                    padding: '9.5px 0',
                    height: 'auto',
                    width: '109px',
                    alignSelf: 'end',
                }}
                title='Tìm kiếm'
            />
        </Box>
    )
}