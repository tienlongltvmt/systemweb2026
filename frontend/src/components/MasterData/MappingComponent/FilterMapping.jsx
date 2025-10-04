import icons from "@assets/icon";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import SelectFieldCustom from "@commons/SelectFieldCustom";
import TextFieldDefault from "@commons/TextFieldDefault";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import ButtonSearch from '@components/MasterData/ButtonSearch';
import DroplistPaging from "@commons/share/DroplistPaging";

const FilterMapping = (props) => {
    const { onClickSearch, category, active, assignCode, type , department, setActive, setCategory, 
            setAssignCode, setType, setDepartment, listAssignCode, onChangeSearch, isSearching,
            listConvertSearchDepartment, listConvertSearchType, handleChooseOptions, listConvertSearchCategory, listConvertSearchAssignCode  } = props;
    const classes = useStyles();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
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

    return (
        <Box>
                <Grid container className={classes.container}>
                    <Box width={250}>
                        {/* <SelectFieldSearch
                            name={'department_id'}
                            placeholder="Chọn đơn vị"
                            label="Đơn vị"
                            control={control}
                            dataOption={isSearching ? [] : listConvertSearchDepartment}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            value={department}
                            setValue={setDepartment}
                            isClearable={true}
                            isSearching={isSearching}
                        /> */}
                        <DroplistPaging
                            placeholder="Chọn đơn vị"
                            label="Đơn vị"
                            control={control}
                            name="custom_id"
                            error=''
                            id="custom_id"
                            selected={department}
                            setSelected={setDepartment}
                            apiUrl='/v2/common/hr.department/get_contact_department_list'
                            labelMarginBottom={12}
                        />
                    </Box>
                    <Box width={250}>
                        <SelectFieldSearch
                            name={'type_ids'}
                            placeholder="Chọn chức năng nhiệm vụ"
                            label="Chức năng nhiệm vụ"
                            control={control}
                            dataOption={isSearching ? [] : listConvertSearchType}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            handleChange={(event) =>
                                handleChooseOptions('type_ids', event)
                            }
                            value={type}
                            setValue={setType}
                            isClearable={true}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Box>
                    <Box width={250}>
                        <SelectFieldSearch
                            name={'category_id'}
                            placeholder="Chọn loại công việc"
                            label="Loại công việc"
                            control={control}
                            error=''
                            dataOption={isSearching ? [] : listConvertSearchCategory}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            value={category}
                            setValue={setCategory}
                            isClearable={true}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Box>
                    <Box width={250}>
                       <SelectFieldSearch
                            name={'active'}
                            placeholder="Trạng thái"
                            label="Trạng thái"
                            control={control}
                            error=''
                            dataOption={listOptionAction}
                            value={active}
                            setValue={setActive}
                            isClearable={false}
                            labelMarginBottom={12}
                        />
                    </Box>
                    <Box width={250}>
                        <SelectFieldSearch
                            name={'assignment_code'}
                            placeholder="Chọn mã giao việc"
                            label="Mã giao việc"
                            control={control}
                            error=''
                            dataOption={isSearching ? [] : listConvertSearchAssignCode}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            value={assignCode}
                            setValue={setAssignCode}
                            isClearable={true}
                            labelMarginBottom={12}
                        />
                    </Box>
                    <Box>
                        <ButtonSearch
                        style={{width: 'auto'}}
                        styleTitle={{color: '#fff'}}
                            title='Tìm kiếm' onClick={onClickSearch}></ButtonSearch>
                    </Box>
                </Grid>
            </Box>
    )
}

export default FilterMapping;