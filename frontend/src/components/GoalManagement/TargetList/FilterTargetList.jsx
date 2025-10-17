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
        if (!Array.isArray(unitData)) return;
        // Nếu đang ở page 1 (không phải load-more) thì thay thế danh sách
        // Ngược lại, nối thêm và loại bỏ trùng theo id
        setListDataUnit((prev) => {
            if (page === 1) return unitData;
            return _.uniqBy([...prev, ...unitData], 'id');
        });
    }, [unitData]);

    const getDepartments = (textSearch, isLoadMore = false, nextPage) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: textSearch || '',
                },
                page: isLoadMore ? nextPage : 1,
                limit: 10,
            },
        };
        if (!isLoadMore) {
            setListDataUnit([]);
            setPage(1);
        } else {
            setPage(nextPage);
        }
        dispatch(getUnitListActionTarget(params, isLoadMore));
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
                            onChangeSearch={_.debounce(onChangeSearchUnit, 700)}
                            onScroll={handleScrollUnit}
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
