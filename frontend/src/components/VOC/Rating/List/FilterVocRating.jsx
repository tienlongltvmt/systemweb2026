import icons from '@assets/icon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import InputSearchComponent from '@commons/InputSearchComponent';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDefault from '@commons/TextFieldDefault';
import { convertDataListDescription } from '@constants/shared';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import { commonApi } from '@services/apis/common';
import { getListDepartmentApi } from '@services/apis/department';
import { searchApi } from '@services/apis/search';
import { getListCategoryV2 } from '@services/apis/workflow';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';

const filterValue = {
    level: 1,
    user: 2,
};

const filterOptions = [
    {
        id: filterValue.level,
        label: 'loai_phieu',
    },
    {
        id: filterValue.user,
        label: 'nguoi_danh_gia',
    },
];

const FilterVocRating = (props) => {
    const {
        setCheckedOptionFilter,
        checkedOptionFilter,
        handSearch,
        filterCondition,
        setFilterCondition,
    } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    //fitler
    const [assessmentPeriod, setAssessmentPeriod] = useState('');
    const [status, setStatus] = useState('');
    const [level, setLevel] = useState('');
    const [levelOptions, setLevelOptions] = useState([]);
    const [users, setUsers] = useState([]);
    const [userRating, setUserRating] = useState([]);
    const [department, setDepartment] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [listAssessmentPeriod, setListAssessmentPeriod] = useState([]);
    const [listStatus, setListStatus] = useState([]);

    useEffect(() => {
        const condition = {
            state: status ? status.value : undefined,
            level: level ? level.value : undefined,
            target_department_id: department ? department.id : undefined,
            employee_id: userRating ? userRating.id : undefined,
            period_id: assessmentPeriod ? assessmentPeriod.id : undefined,
        };
        setFilterCondition(condition);
    }, [status, assessmentPeriod, level, department, userRating]);

    const getDepartment = (inputValue) => {
        const param = {
            data: {
                login: userInfo.login,
                limit: 100,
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
                    setDepartments(convertDataListDescription(DATA?.records));
                }
            })
            .finally(() => {});
    };

    const getEmployee = (inputValue) => {
        const paramEmployee = {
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
            key: 'hr.employee',
            method: 'get_list',
        };
        commonApi(paramEmployee)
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
                    setUsers(temp);
                }
            })
            .finally(() => {});
    };

    const getLevel = () => {
        const paramLevel = {
            data: {
                login: userInfo.login,
                limit: 100,
                page: 1,
                params: {
                    field: 'level',
                },
            },
            key: 'voc.delegate.level',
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
                    setLevelOptions(temp);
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
            key: 'voc.assessment',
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
        //lấy thông tin phòng ban
        getDepartment();
        //lấy thông tin người đại diện
        getEmployee();
        //lấy thông tin level
        getLevel();
        //lấy thông tin kỳ đánh giá
        getAssetPeriod();
        //lấy thông tin trạng thái
        getStatus();
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'departmentRating') {
            getDepartment(inputValue);
        }
        if (fieldName === 'userRating') {
            getEmployee(inputValue);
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
                                        edge='start'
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
                <Box display='flex' pt={2}>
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
                        name='assessmentPeriod'
                        error=''
                        control={control}
                        label={t('ky_danh_gia')}
                        placeholder={t('ky_danh_gia')}
                        value={assessmentPeriod}
                        setValue={setAssessmentPeriod}
                        dataOption={listAssessmentPeriod}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name='status'
                        error=''
                        control={control}
                        label={t('trang_thai')}
                        placeholder={t('trang_thai')}
                        value={status}
                        setValue={setStatus}
                        dataOption={listStatus}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name='departmentRating'
                        error=''
                        control={control}
                        label={t('don_vi_duoc_danh_gia')}
                        placeholder={t('don_vi_duoc_danh_gia')}
                        value={department}
                        setValue={setDepartment}
                        dataOption={departments}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                    />
                </Box>
                {/* Điều kiện lọc */}
                {checkedOptionFilter.includes(filterValue.level) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name='level'
                            error=''
                            control={control}
                            label={t('loai_phieu')}
                            placeholder={t('chon_loai_phieu')}
                            value={level}
                            setValue={setLevel}
                            dataOption={levelOptions}
                        />
                    </Box>
                )}
                {checkedOptionFilter.includes(filterValue.user) && (
                    <Box width={220}>
                        <SelectFieldSearch
                            name='userRating'
                            error=''
                            control={control}
                            label={t('nguoi_danh_gia')}
                            placeholder={t('nguoi_danh_gia')}
                            value={userRating}
                            setValue={setUserRating}
                            dataOption={users}
                            onChangeSearch={_.debounce(onChangeSearch, 1000)}
                        />
                    </Box>
                )}
                {/* Hết điều kiện lọc */}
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

export default FilterVocRating;
