import icons from "@assets/icon";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import InputSearchComponent from "@commons/InputSearchComponent";
import { RangeDateCustomize } from "@commons/RangeDateSelect";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDefault from "@commons/TextFieldDefault";
import { convertDataListDescription } from "@constants/shared";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import { getListDepartmentApi } from "@services/apis/department";
import { searchApi } from "@services/apis/search";
import { getListCategoryV2 } from "@services/apis/workflow";
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import { useTranslation } from "react-i18next";
import { importantOptions, primitiOptions } from "../JobLookup/FilterJobLookup";
import useStyles from './styles';

const filterValue = {
    primity: 1,
    time: 2,
    department: 3
}

const filterOptions = [
    {
        id: filterValue.primity,
        label: 'muc_do_uu_tien'
    },
    {
        id: filterValue.time,
        label: 'thoi_gian'
    },
    {
        id: filterValue.department,
        label: 'phong_ban_xu_ly'
    }
]

const FilterJobRecurrent = props => {
    const { setCheckedOptionFilter, checkedOptionFilter, handSearch, filterCondition, setFilterCondition } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const [contentSearch, setContentSearch] = useState('');
    const {t} = useTranslation();
    //fitler
    const [workType, setWorkType] = useState('');
    const [createDate, setCreateDate] = useState([]);
    const [criticalLevel, setCriticalLevel] = useState('');
    const [primity, setPrimity] = useState('');
    const [department, setDepartment] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [departmentsSearch, setDepartmentsSearch] = useState([]);
    const [works, setWorks] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        const condition = {
            keyword: contentSearch,
            default_impact: criticalLevel ? criticalLevel.key : undefined,
            default_urgency: primity ? primity.key : undefined,
            from_date: createDate && createDate.length > 0 ? createDate[0].format('YYYY-MM-DD') : undefined,
            department_id: department ? department.id : undefined,
            value: {
                type_menu: workType ? workType.id : undefined,
                filter_domain_important_id: criticalLevel ? criticalLevel.key : undefined,
                filter_domain_urgency_id: primity ? primity.key : undefined,
                filter_processing_department_id: department ? department.id : undefined,
            },
            category_id: workType ? workType.id : undefined,
        }
        setFilterCondition(condition);
    }, [contentSearch, criticalLevel, workType, createDate, primity, department])


    // Lấy thông tin 
    useEffect(() => {
        const payload = {
            login: userInfo.login,
            limit: 100,
            page: 1,
        }
        const categoryRequest = getListCategoryV2(payload);
        const departmentRequest = getListDepartmentApi(payload);
        Promise.all([categoryRequest, departmentRequest]).then(res => {
            const works = res[0].data.result.DATA.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val.name
                }
                return temp;
            });
            setWorks(works);
            setDepartments(convertDataListDescription(res[1].data.result.list_department));
        })
    }, [])

    const hanchangeRangeCreateDate = (key, value) => {
        if (value && value.length === 2) setCreateDate([`${value[0].format('YYYY-MM-DD')}`, `${value[1].format('YYYY-MM-DD')}`]);
        else setCreateDate([])
    }

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'department' && !_.isEmpty(String(inputValue))) {
            setIsSearching(true);
            const param = {
                key_word: inputValue,
                limit: 10,
                login: userInfo.login,
                model: "hr.department",
                page: 1
            }
            searchApi(param).then(res => {
                const result = res?.data?.result;
                if (result.RESULT === "SUCCESS") {
                    setDepartmentsSearch(convertDataListDescription(result.list_result))
                }
            }).catch(err => {
                console.error(err)
            })
                .finally(() => {
                    setIsSearching(false)
                })
        }
        if (_.isEmpty(String(inputValue))) {
            setDepartmentsSearch([]);
            setIsSearching(false);
        }
    }

    const listDepartment = departmentsSearch && departmentsSearch.length > 0 ? departmentsSearch : departments;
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

    const Options = props => {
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
            <List sx={{ width: '100%', maxWidth: 360, }}>
                {filterOptions.map((value) => {
                    const labelId = `checkbox-list-label-${value.id}`;

                    return (
                        <ListItem
                            key={value.id}
                            disablePadding
                        >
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
        )
    }
    ////////////////////////////////////////

    return (
        <Box>
            <Grid container className={classes.container}>
                <Box display='flex' pt={2}>
                    <ButtonIcon iconSvg={icons.settingIcon} onClick={handleClick} titleTooltip={t('lua_chon_tieu_chi')}></ButtonIcon>
                    <Typography style={{ fontWeight: 700, fontSize: 14, color: '#3E85F7', marginLeft: 12 }}>{t('bo_loc')}:</Typography>
                </Box>

                <Box width={220}>
                    <SelectFieldSearch
                        name='type_work'
                        error=''
                        control={control}
                        label={t('loai_cong_viec')}
                        placeholder={t('chon_loai_cong_viec')}
                        value={workType}
                        setValue={setWorkType}
                        dataOption={works}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name='type_work'
                        error=''
                        control={control}
                        label={t('muc_do_quan_trong')}
                        placeholder={t('chon_muc_do_quan_trong')}
                        value={criticalLevel}
                        setValue={setCriticalLevel}
                        dataOption={importantOptions}
                    />
                </Box>
                {/* Điều kiện lọc */}
                {checkedOptionFilter.includes(filterValue.primity) && <Box width={220}>
                    <SelectFieldSearch
                        name='primity'
                        error=''
                        control={control}
                        label={t('muc_do_uu_tien')}
                        placeholder={t('chon_muc_do_uu_tien')}
                        value={primity}
                        setValue={setPrimity}
                        dataOption={primitiOptions}
                    />
                </Box>
                }
                {checkedOptionFilter.includes(filterValue.time) && <Box width={220}>
                    <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>{t('ngay_tao')}</Typography>
                    <RangeDateCustomize
                        value={createDate}
                        onChange={setCreateDate}
                        placeHolder={t('chon_ngay_tao')}

                    />
                </Box>
                }
                {checkedOptionFilter.includes(filterValue.department) && <Box width={220}>
                    <SelectFieldSearch
                        name='department'
                        error=''
                        control={control}
                        label={t('phong_ban_xu_ly')}
                        placeholder={t('chon_phong_ban_xu_ly')}
                        value={department}
                        setValue={setDepartment}
                        dataOption={isSearching ? [] : listDepartment}
                        isSearching={isSearching}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                    />
                </Box>
                }
                {/* Hết điều kiện lọc */}
                <Box width={220}>
                    <InputSearchComponent
                        name='contentSearch'
                        error=''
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
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title={t('tim_kiem')}></ButtonContainer>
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
    )
}

export default FilterJobRecurrent;