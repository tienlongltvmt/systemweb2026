import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import TextFieldDefault from '@commons/TextFieldDefault';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useState, memo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';

import SelectOptionFilters from './SelectOptionFilters';
import icons from '@assets/icon';
import { filterOptions, filterValue, listCheckCmsOption, listOptionAction, listSyncOption, listTypeProjectOption } from './data';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { convertDataListDescription, convertDataListSelection, handleSetListColumnChecked } from '@constants/shared';

const Filter = (props) => {
    const { setCheckedOptionFilter, checkedOptionFilter = [], handSearch, handleChangeFilterProject, filterProject } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    // state
    const [regions, setRegions] = useState([]);
    const [types, setTypes] = useState([]);
    const [investors, setInvestors] = useState([]);
    // const [investorBranchs, setInvestorBranchs] = useState([]);
    const [levels,setLevels] = useState([]);
    // searching
    const [dataSearch, setDataSearch] = useState({
        data: [],
        status: false,
    });
    // list default
    useEffect(() => {
        getListRegion();
        getListTypeProject();
        getListInvestor();
        // getListInvestorBranch();
        getListLevels();
    }, []);
    // khu vực
    const getListRegion = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    field: 'region',
                    // keyword,
                },
            },
            key: 'project.management',
            method: 'get_selection_field_info',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListSelection(res?.data?.result?.DATA);
            if (regions?.length <= 0) {
                setRegions(data);
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // loại dự án
    const getListTypeProject = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    field: 'type',
                    // keyword,
                },
            },
            key: 'project.management',
            method: 'get_selection_field_info',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListSelection(res?.data?.result?.DATA);
            if (types?.length <= 0) {
                setTypes(data);
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // chủ đầu tư
    const getListInvestor = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                limit: 20,
                page: 1,
                sort: 'create_date desc',
                params: {
                    filter_conditions: {
                        keyword,
                    },
                },
            },
            key: 'project.investor',
            method: 'get_list_investor',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
            if (investors?.length <= 0) {
                setInvestors(data);
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // chi nhánh chủ đầu tư
    // const getListInvestorBranch = async (keyword = '') => {
    //     const payload = {
    //         data: {
    //             login: userInfo?.login,
    //             limit: 20,
    //             page: 1,
    //             sort: 'create_date desc',
    //             params: {
    //                 filter_conditions: {
    //                     keyword,
    //                 },
    //             },
    //         },
    //         key: 'project.branch.investor',
    //         method: 'get_list_branch_investor',
    //     };
    //     const res = await commonApi(payload);

    //     if (res?.data?.result?.RESULT === 'SUCCESS') {
    //         const data = convertDataListDescription(res?.data?.result?.DATA?.records, true);
    //         if (investors?.length <= 0) {
    //             setInvestorBranchs(data);
    //         }
    //         if (keyword) {
    //             handleDataSearch(data, true);
    //         }
    //     } else {
    //         toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
    //     }
    // };
    // get level project
    const getListLevels = async (keyword = '') => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {},
            },
            key: 'project.management',
            method: 'get_all_level_project',
        };
        // waiting api levels
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = res?.data?.result?.DATA?.records?.length > 0 ?res?.data?.result?.DATA?.records.map((i ) => {
                return {
                    id:i.id,
                    value:i.value,
                    label:i.value,
                }
            }) : [];
            if (investors?.length <= 0) {
                setLevels(data)
            }
            if (keyword) {
                handleDataSearch(data, true);
            }
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách khu vực');
        }
    };
    // handle setDataSearch

    const handleDataSearch = (data, status) => {
        setDataSearch({
            data,
            status,
        });
    };
    // change search
    const handleChangeSearch = (params) => {
        if (!_.isEmpty(params?.inputValue)) {
            // if (params.fieldName === 'region') {
            //     getListRegion(params.inputValue);
            // }
            // if (params.fieldName === 'type') {
            //     getListTypeProject(params.inputValue);
            // }
            if (params.fieldName === 'investor_id') {
                getListInvestor(params.inputValue);
            }
            if (params.fieldName === 'investor_branch_id') {
                getListInvestorBranch(params.inputValue);
            }
            if (params.fieldName === 'level') {
            }
        }

        if (_.isEmpty(params?.inputValue)) {
            handleDataSearch([], false);
        }
    };

    // data show field

    const dataOptionInvertor = dataSearch.data && dataSearch.status ? dataSearch.data : investors
    // const dataOptionInvertorBranchs = dataSearch.data && dataSearch.status ? dataSearch.data : investorBranchs

    const handleSetCheckedColumn = (value) => {
        handleSetListColumnChecked(value)
        setCheckedOptionFilter(value)
    }
    return (
        <Box>
            <Grid container className={classes.container}>
                <Box display="flex" pt={2}>
                    <SelectOptionFilters checked={checkedOptionFilter} setChecked={handleSetCheckedColumn} filterOptions={filterOptions}>
                        <ButtonIcon iconSvg={icons.settingIcon} titleTooltip="Lựa chọn tiêu chí"></ButtonIcon>
                    </SelectOptionFilters>
                    <Typography style={{ fontWeight: 700, fontSize: 14, color: '#3E85F7', marginLeft: 12 }}>Bộ lọc:</Typography>
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name={'level'}
                        label="Cấp dự án "
                        control={control}
                        placeholder="Chọn cấp dự án "
                        dataOption={levels || []}
                        handleChange={(event) => handleChangeFilterProject('level', event)}
                        value={filterProject?.value['level']}
                        onChangeSearch={_.debounce(handleChangeSearch, 700)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name={'investor_id'}
                        label="Chủ đầu tư"
                        control={control}
                        placeholder="Chọn chủ đầu tư"
                        dataOption={dataOptionInvertor || []}
                        handleChange={(event) => handleChangeFilterProject('investor_id', event)}
                        value={filterProject?.value['investor_id']}
                        onChangeSearch={_.debounce(handleChangeSearch, 700)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name={'active'}
                        label="Trạng thái hiệu lực"
                        control={control}
                        placeholder="Chọn trạng thái hiệu lực"
                        dataOption={listOptionAction || []}
                        handleChange={(event) => handleChangeFilterProject('active', event)}
                        value={filterProject?.value['active']}
                    />
                </Box>
                {checkedOptionFilter.includes(filterValue.type) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name={'type'}
                            label="Loại dự án"
                            control={control}
                            placeholder="Chọn loại dự án"
                            dataOption={types || []}
                            handleChange={(event) => handleChangeFilterProject('type', event)}
                            value={filterProject?.value['type']}
                            onChangeSearch={_.debounce(handleChangeSearch, 700)}
                        />
                    </Box>
                )}
                {/* {checkedOptionFilter.includes(filterValue.investor_branch) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name={'investor_branch_id'}
                            label="Chi nhánh chủ đầu tư"
                            control={control}
                            placeholder="Chọn chi nhánh chủ dầu tư"
                            dataOption={dataOptionInvertorBranchs || []}
                            handleChange={(event) => handleChangeFilterProject('investor_branch_id', event)}
                            value={filterProject?.value['investor_branch_id']}
                            onChangeSearch={_.debounce(handleChangeSearch, 700)}
                        />
                    </Box>
                )} */}
                {checkedOptionFilter.includes(filterValue.region) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name={'region'}
                            label="Khu vực"
                            control={control}
                            placeholder="Chọn khu vực"
                            dataOption={regions || []}
                            handleChange={(event) => handleChangeFilterProject('region', event)}
                            value={filterProject?.value['region']}
                            onChangeSearch={_.debounce(handleChangeSearch, 700)}
                        />
                    </Box>
                )}
                {checkedOptionFilter.includes(filterValue.sync_sap) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name={'sync_sap'}
                            label="Trạng thái đồng bộ"
                            control={control}
                            placeholder="Chọn trạng thái đồng bộ "
                            dataOption={listSyncOption || []}
                            handleChange={(event) => handleChangeFilterProject('sync_sap', event)}
                            value={filterProject?.value['sync_sap']}
                        />
                    </Box>
                )}
                {checkedOptionFilter.includes(filterValue.create_date) && (
                    <Box width={220}>
                        <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>Ngày tạo</Typography>
                        <RangeDateCustomize
                            value={filterProject?.value['create_date']}
                            onChange={(event) => handleChangeFilterProject('create_date', event)}
                            placeHolder="Chọn ngày tạo"
                        />
                    </Box>
                )}
                {checkedOptionFilter.includes(filterValue.check_cms) &&
                     <Box width={220}>
                     <SelectFieldSearch
                         name={'check_cms'}
                         label="Trình hồ sơ"
                         control={control}
                         placeholder="Chọn trình hồ sơ"
                         dataOption={listCheckCmsOption || []}
                         handleChange={(event) => handleChangeFilterProject('check_cms', event)}
                         value={filterProject?.value['check_cms']}
                     />
                 </Box>
                }
                <Box width={220}>
                    <InputSearchComponent
                        name="keyword"
                        error=""
                        control={control}
                        title="Nhập nội dung tìm kiếm"
                        placeholder="Nhập nội dung tìm kiếm"
                        value={filterProject?.value['keyword']}
                        setValue={(event) => handleChangeFilterProject('keyword', event)}
                        dataOption={[]}
                        handleSearch={handSearch}
                    />
                </Box>
                <Box style={{ paddingTop: '20px' }}>
                    <ButtonContainer
                        onClick={handSearch}
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title="Tìm kiếm"
                    ></ButtonContainer>
                </Box>
            </Grid>
        </Box>
    );
};

export default memo(Filter);
