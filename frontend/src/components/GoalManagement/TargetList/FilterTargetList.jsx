import React, { useEffect, useState } from 'react';
import { Box, Grid, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePickerHelper } from '@helpers/';
import { statusTarget } from '@constants/options';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { getUnitListActionTarget } from '@services/actions/targetList';
import _ from 'lodash';

export default function FilterTargetList(props) {
    const { handleSearch, searchParams, setSearchParams } = props;
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const dispatch = useDispatch();
    const unitData = useSelector((state) => state?.targetList?.unitData);
    const [page, setPage] = useState(1);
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

    const getDepartments = (textSearch, isLoadMore = false, nextPage) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: textSearch || '',
                },
                page: isLoadMore ? nextPage : 1,
                limit: 20,
            },
        };
        dispatch(getUnitListActionTarget(params, isLoadMore));
        if (isLoadMore) {
            setPage(nextPage);
        } else {
            setPage(1);
        }
    };

    const onChangeUnit = (val) => {
        setSearchParams({
            ...searchParams,
            unit: val,
        });
    };

    const onChangeStatus = (val) => {
        setSearchParams({
            ...searchParams,
            status: val,
        });
    };

    const onChangeTextSearch = (val) => {
        setSearchParams({
            ...searchParams,
            searchText: val,
        });
    };

    const onChangeSearchUnit = ({inputValue})=>{
        getDepartments(inputValue);
    }

    const handleScrollUnit = (name, distanceScroll) => {
        if (distanceScroll < 50) {
            getDepartments(searchParams.unitKeyword || '', true, page + 1);
        }
    }

    return (
        <Box className='filter-arrea'>
            <Box className='wrap-elm'>
                <Box className='group-input'>
                    <Box>
                        <InputSearchComponent
                            name='contentSearch'
                            error=''
                            control={control}
                            title='Từ khoá tìm kiếm'
                            placeholder='Từ khoá tìm kiếm'
                            value={searchParams.searchText}
                            handleOnChange={onChangeTextSearch}
                            // handleSearch={handleSearch}
                            labelMarginBottom={12}
                        />
                    </Box>

                    <Box>
                        <SelectFieldSearch
                            name='unit'
                            error=''
                            control={control}
                            label='Đơn vị'
                            placeholder='Tất cả'
                            value={searchParams.unit}
                            // setValue={setUnit}
                            dataOption={listDataUnit}
                            labelMarginBottom={12}
                            handleChange={onChangeUnit}
                            onChangeSearch={_.debounce(onChangeSearchUnit, 500)}
                        />
                    </Box>
                    <Box>
                        <DatePickerHelper
                            preventClear={true}
                            title='Năm'
                            control={control}
                            name='planningYear'
                            error=''
                            placeholder='Tất cả'
                            FormatDateConfig='YYYY'
                            labelMarginBottom={12}
                            defaultValue={searchParams.planningYear}
                            onlyYearPicker
                            isShowIcon={true}
                            handleChangeDate={(date) => {
                                setSearchParams({
                                    ...searchParams,
                                    planningYear: date,
                                });
                            }}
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
                    </Box>

                    <Box>
                        <SelectFieldSearch
                            name='status'
                            error=''
                            control={control}
                            label='Trạng thái'
                            placeholder='Tất cả'
                            value={searchParams.status}
                            dataOption={statusTarget}
                            labelMarginBottom={12}
                            handleChange={onChangeStatus}
                        />
                    </Box>
                </Box>

                <Box className='group-action'>
                    <ButtonContainer
                        onClick={handleSearch}
                        styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                        style={{
                            backgroundColor: '#669FCF',
                            borderRadius: '50px',
                            padding: '9.5px 0',
                            height: 'auto',
                            width: '100%',
                        }}
                        title='Tìm kiếm'
                    />
                </Box>
            </Box>
        </Box>
    );
}
