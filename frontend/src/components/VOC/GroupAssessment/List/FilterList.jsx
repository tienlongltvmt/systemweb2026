import icons from '@assets/icon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import { commonApi } from '@services/apis/common';
import { t } from 'i18next';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';

const filterValue = {
    department: 1,
    level: 2,
    category: 3,
};

const filterOptions = [
    // {
    //     id: filterValue.department,
    //     label: 'Đơn vị'
    // },
    // {
    //     id: filterValue.level,
    //     label: 'Org level'
    // },
    {
        id: filterValue.category,
        label: 'lop_danh_gia',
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
    //fitler
    const [assessmentPeriod, setAssessmentPeriod] = useState('');
    const [groupType, setGroupType] = useState('');
    const [contentSearch, setContentSearch] = useState('');
    const [status, setStatus] = useState('');
    const [level, setLevel] = useState('');
    const [dataOptionGroupType, setDataOptionGroupType] = useState([]);
    const [categories, setCategories] = useState([]);
    const [category, setCategory] = useState([]);
    const [department, setDepartment] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [listAssessmentPeriod, setListAssessmentPeriod] = useState([]);
    const [listStatus, setListStatus] = useState([]);

    useEffect(() => {
        const condition = {
            keyword: contentSearch ? contentSearch : undefined,
            state: status ? status.value : undefined,
            group_type: groupType ? groupType.value : undefined,
            category_id: category ? category.value : undefined,
            period_id: assessmentPeriod ? assessmentPeriod.id : undefined,
        };
        setFilterCondition(condition);
    }, [status, assessmentPeriod, category, contentSearch, groupType]);

    const getCategory = (inputValue) => {
        const paramCategory = {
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
            key: 'voc.ass_category',
            method: 'get_list',
        };
        commonApi(paramCategory)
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
                    setCategories(temp);
                }
            })
            .finally(() => {});
    };

    const getGroupType = () => {
        const paramLevel = {
            data: {
                login: userInfo.login,
                limit: 100,
                page: 1,
                params: {
                    field: 'group_type',
                },
            },
            key: 'voc.group',
            method: 'get_selection_field_info',
        };
        commonApi(paramLevel)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    const temp = DATA.map((item) => ({
                        id: item.value,
                        value: item.value,
                        label: item.string,
                    }));
                    setDataOptionGroupType(temp);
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

    const getStatus = () => {
        const paramStatus = {
            data: {
                login: userInfo.login,
                limit: 100,
                page: 1,
                params: {
                    field: 'state',
                },
            },
            key: 'voc.ass_group',
            method: 'get_selection_field_info',
        };
        commonApi(paramStatus)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    const temp = DATA.map((item) => ({
                        id: item.value,
                        value: item.value,
                        label: item.string,
                    }));
                    setListStatus(temp);
                }
            })
            .finally(() => {});
    };

    // Lấy thông tin
    useEffect(() => {
        //lấy thông tin category
        getCategory();
        //lấy thông tin kỳ đánh giá
        getAssetPeriod();
        //lấy thông tin trạng thái
        getStatus();
        //lấy thông tin loại nhóm
        getGroupType();
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'category') {
            getCategory(inputValue);
        }
        if (fieldName === 'assessmentPeriod') {
            getAssetPeriod(inputValue);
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
                        name="groupType"
                        error=""
                        control={control}
                        label={t('loai_nhom')}
                        placeholder={t('chon_loai_nhom')}
                        value={groupType}
                        setValue={setGroupType}
                        dataOption={dataOptionGroupType}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name="status"
                        error=""
                        control={control}
                        label={t('chon_trang_thai')}
                        placeholder={t('trang_thai')}
                        value={status}
                        setValue={setStatus}
                        dataOption={listStatus}
                    />
                </Box>
                {/* Điều kiện lọc */}
                {checkedOptionFilter.includes(filterValue.category) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name="category"
                            error=""
                            control={control}
                            label={t('lop_danh_gia')}
                            placeholder={t('chon_lop_danh_gia')}
                            value={category}
                            setValue={setCategory}
                            dataOption={categories}
                            onChangeSearch={_.debounce(onChangeSearch, 1000)}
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
