import icons from '@assets/icon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDefault from '@commons/TextFieldDefault';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListSelection,
} from '@constants/shared';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import { commonApi } from '@services/apis/common';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';

const filterValue = {
    department: 1,
    level: 2,
    active_month: 3,
};

const filterOptions = [
    {
        id: filterValue.department,
        label: 'don_vi',
    },
    {
        id: filterValue.level,
        label: 'cap_don_vi',
    },
    {
        id: filterValue.active_month,
        label: 'so_thang_hoat_dong',
    },
];

const FilterList = (props) => {
    const { setCheckedOptionFilter, checkedOptionFilter, handSearch, setFilterCondition } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const { t } = useTranslation();
    //fitler
    const [assessmentPeriod, setAssessmentPeriod] = useState('');
    const [categoryType, setCategoryType] = useState('');
    const [contentSearch, setContentSearch] = useState('');
    const [dataOptionCategoryType, setDataOptionCategoryType] = useState([]);
    const [listAssessmentPeriod, setListAssessmentPeriod] = useState([]);
    const [department, setDepartment] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [dateActive, setDateActive] = useState(null);
    const [orgLevel, setOrgLevel] = useState(null);
    const [dataSearch, setDataSearch] = useState([]);

    useEffect(() => {
        const condition = {
            keyword: contentSearch ? contentSearch : undefined,
            category_type: categoryType ? categoryType.value : undefined,
            period_id: assessmentPeriod ? assessmentPeriod.id : undefined,
            org_department_id: department ? department?.id : undefined,
            active_month: dateActive ? +dateActive : undefined,
            org_level: orgLevel ? +orgLevel : undefined,
        };
        setFilterCondition(condition);
    }, [assessmentPeriod, contentSearch, categoryType, department, dateActive, orgLevel]);

    const getCategoryType = () => {
        const paramLevel = {
            data: {
                login: userInfo.login,
                limit: 20,
                page: 1,
                params: {
                    field: 'category_type',
                },
            },
            key: 'voc.ass_category',
            method: 'get_selection_field_info',
        };
        commonApi(paramLevel)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    const temp = convertDataListSelection(DATA);
                    setDataOptionCategoryType(temp);
                }
            })
            .finally(() => {});
    };

    const getAssetPeriod = (inputValue) => {
        const paramPeriod = {
            data: {
                login: userInfo.login,
                limit: 20,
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
                    const temp = convertDataList(DATA?.records);
                    if (inputValue) {
                        setDataSearch({
                            isSuccess: true,
                            data: temp,
                        });
                    } else {
                        setListAssessmentPeriod(temp);
                    }
                }
            })
            .finally(() => {});
    };

    const getDepartment = (inputValue) => {
        const param = {
            data: {
                login: userInfo.login,
                limit: 20,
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
        commonApi(param)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    if (inputValue) {
                        setDataSearch({
                            isSuccess: true,
                            data: convertDataListDescription(DATA?.records),
                        });
                    } else {
                        setDepartments(convertDataListDescription(DATA?.records));
                    }
                }
            })
            .finally(() => {});
    };

    // Lấy thông tin
    useEffect(() => {
        //lấy thông tin kỳ đánh giá
        getAssetPeriod();
        //lấy thông tin trạng thái
        //lấy thông tin phòng ban
        getDepartment();
        //lấy thông tin loại đánh giá
        getCategoryType();
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (!_.isEmpty(inputValue)) {
            if (fieldName === 'departmentRating') {
                getDepartment(inputValue);
            }
            if (fieldName === 'assessmentPeriod') {
                getAssetPeriod(inputValue);
            }
        }
        if (_.isEmpty(inputValue)) {
            setDataSearch({
                isSuccess: false,
                data: [],
            });
        }
    };

    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'filter-job' : undefined;

    const Options = (props) => {
        const { checked, setChecked } = props;
        const handleToggle = (value) => () => {
            const currentIndex = checked.indexOf(value);
            const newChecked = [...checked];

            if (currentIndex === -1) {
                newChecked.push(value);
            } else {
                newChecked.splice(currentIndex, 1);
            }

            setChecked(newChecked);
        };
        return (
            <List sx={{ width: '100%', maxWidth: 360 }}>
                {filterOptions.map((value) => {
                    const labelId = `checkbox-list-label-${value.id}`;

                    return (
                        <ListItem key={value.id} disablePadding>
                            <ListItemButton role={undefined} onClick={handleToggle(value.id)} dense>
                                <ListItemIcon>
                                    <Checkbox
                                        edge="start"
                                        checked={checked.indexOf(value.id) !== -1}
                                        tabIndex={-1}
                                        disableRipple
                                        inputProps={{ 'aria-labelledby': labelId }}
                                        sx={{
                                            '& .MuiSvgIcon-root': { fontSize: 24 },
                                            color: '#B3B3B3',
                                            '&.Mui-checked': {
                                                color: '#4F4F4F',
                                            },
                                            '& .MuiCheckbox-indeterminate': {
                                                color: '#4F4F4F !important',
                                                background: '#4F4F4F !important',
                                            },
                                        }}
                                    />
                                </ListItemIcon>
                                <ListItemText id={labelId} primary={t(value.label)} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        );
    };
    ////////////////////////////////////////

    return (
        <Box>
            <Grid container className={classes.container}>
                <Box display="flex" pt={2}>
                    <ButtonIcon
                        iconSvg={icons.settingIcon}
                        onClick={handleClick}
                        titleTooltip={t('lua_chon_tieu_chi')}
                    ></ButtonIcon>
                    <Typography
                        style={{ fontWeight: 700, fontSize: 14, color: '#3E85F7', marginLeft: 12 }}
                    >
                        {t('bo_loc')}:
                    </Typography>
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name="categoryType"
                        error=""
                        control={control}
                        label={t('loai_lop_danh_gia')}
                        placeholder={t('loai_lop_danh_gia')}
                        value={categoryType}
                        setValue={setCategoryType}
                        dataOption={dataOptionCategoryType}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name="assessmentPeriod"
                        error=""
                        control={control}
                        label={t('ky_danh_gia')}
                        placeholder={t('chon_ky')}
                        value={assessmentPeriod}
                        setValue={setAssessmentPeriod}
                        dataOption={
                            dataSearch.isSuccess && dataSearch.data
                                ? dataSearch.data
                                : listAssessmentPeriod
                        }
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>

                {/* Điều kiện lọc */}
                {checkedOptionFilter.includes(filterValue.department) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name="departmentRating"
                            error=""
                            control={control}
                            label={t('don_vi')}
                            placeholder={t('chon_don_vi')}
                            value={department}
                            setValue={setDepartment}
                            dataOption={
                                dataSearch.isSuccess && dataSearch.data
                                    ? dataSearch.data
                                    : departments
                            }
                            onChangeSearch={_.debounce(onChangeSearch, 1000)}
                        />
                    </Box>
                )}
                {checkedOptionFilter.includes(filterValue.active_month) && (
                    <Box width={220}>
                        <TextFieldDefault
                            name="date_active_filter"
                            control={control}
                            title={t('so_thang_hoat_dong')}
                            placeholder={t('so_thang_hoat_dong')}
                            value={dateActive}
                            setValue={setDateActive}
                            isTel={true}
                            type="number"
                        />
                    </Box>
                )}
                {checkedOptionFilter.includes(filterValue.level) && (
                    <Box width={220}>
                        <TextFieldDefault
                            name="org_level_filter"
                            control={control}
                            title={t('cap_don_vi')}
                            placeholder={t('cap_don_vi')}
                            value={orgLevel}
                            setValue={setOrgLevel}
                            isTel={true}
                            type="number"
                        />
                    </Box>
                )}
                {/* Hết điều kiện lọc */}
                <Box width={220}>
                    <InputSearchComponent
                        name="contentSearch"
                        error=""
                        control={control}
                        title={t('nhap_noi_dung_tim_kiem')}
                        placeholder={t('nhap_noi_dung_tim_kiem')}
                        value={contentSearch}
                        setValue={setContentSearch}
                        dataOption={[]}
                        handleSearch={handSearch}
                    />
                </Box>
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
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'left',
                }}
            >
                <Options checked={checkedOptionFilter} setChecked={setCheckedOptionFilter} />
            </Popover>
        </Box>
    );
};

export default FilterList;
