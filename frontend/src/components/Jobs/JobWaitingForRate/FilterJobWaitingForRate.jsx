import icons from "@assets/icon";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import InputSearchComponent from "@commons/InputSearchComponent";
import { RangeDateCustomize } from "@commons/RangeDateSelect";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDefault from "@commons/TextFieldDefault";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import { commonApi } from "@services/apis/common";
import { getListPersonnelApi } from "@services/apis/personnel";
import { searchApi } from "@services/apis/search";
import { t } from "i18next";
import * as _ from 'lodash';
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';

const filterValue = {
    implement: 1,
    primity: 2,
    deadline: 3
}

const filterOptions = [
    {
        id: filterValue.implement,
        label: 'nguoi_thuc_hien'
    },
    {
        id: filterValue.primity,
        label: 'muc_do_uu_tien'
    },
    {
        id: filterValue.deadline,
        label: 'deadline'
    }
]

const rates = [
    {
        id: 1,
        value: 1,
        label: 'chua_danh_gia',
        key: false
    },
    {
        id: 2,
        value: 2,
        label: 'da_danh_gia',
        key: true
    }
]

const primitiOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'binh_thuong',
            key: '1'
        },
        {
            id: 2,
            value: 2,
            label: 'khan_cap',
            key: '2'
        }

    ]

const importantOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'thong_thuong',
            key: '1'
        },
        {
            id: 2,
            value: 2,
            label: 'quan_trong',
            key: '2'
        },
        {
            id: 3,
            value: 3,
            label: 'rat_quan_trong',
            key: '3'
        }

    ]

const jobOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'giao_viec',
            key: 'task'
        },
        {
            id: 2,
            value: 2,
            label: 'dich_vu_ho_tro',
            key: 'service_desk'
        },
        {
            id: 3,
            value: 3,
            label: 'ho_so',
            key: 'cms'
        }

    ]

const FilterJobWaitingForRate = props => {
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
    const [workType, setWorkType] = useState('');
    const [criticalLevel, setCriticalLevel] = useState('');
    const [contentSearch, setContentSearch] = useState('');
    //fitler
    const [implement, setimplement] = useState('');
    const [primity, setPrimity] = useState('');
    const [rate, setRate] = useState({
        id: 1,
        value: 1,
        label: 'chua_danh_gia',
        key: false
    },);
    const [deadline, setDeadline] = useState([]);
    const [usersData, setUsersData] = useState([]);

    useEffect(() => {
        const condition = {
            type: workType ? workType.key : undefined,
            default_impact: criticalLevel ? criticalLevel.key : undefined,
            keyword: contentSearch,
            user_id: implement ? implement.id : undefined,
            default_urgency: primity ? primity.key : undefined,
            deadline_date: deadline && deadline.length > 0 ? deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
            rated: rate ? rate.key : undefined,
        }
        setFilterCondition(condition);
    }, [workType, criticalLevel, contentSearch, implement, primity, deadline, rate])


    // Lấy thông tin dự án, user
    useEffect(() => {
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 100,
                    page: 1
                },
            },
            key: "res.users",
            method: "get_users",
        }
        commonApi(payloadUsers).then(res => {
            const lstUsers = res.data.result.DATA.records.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                }
                return temp;
            });
            setUsersData(lstUsers);
        })
    }, [])

    const hanchangeRangeDeadline = (key, value) => {
        if (value && value.length === 2) setDeadline([`${value[0].format('YYYY-MM-DD')}`, `${value[1].format('YYYY-MM-DD')}`]);
        else setDeadline([])
    }

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'implement') {
            const payloadUsers = {
                data: {
                    login: userInfo.login,
                    params: {
                        name: inputValue,
                        limit: 100,
                        page: 1
                    },
                },
                key: "res.users",
                method: "get_users",
            }
            commonApi(payloadUsers).then(res => {
                const lstUsers = res.data.result.DATA.records.map(val => {
                    const temp = {
                        id: val.id,
                        value: val.id,
                        label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                    }
                    return temp;
                });
                setUsersData(lstUsers);
            })
        }
    }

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
                <Box className={classes.boxFilter}>
                    <ButtonIcon iconSvg={icons.settingIcon} onClick={handleClick} titleTooltip={t('lua_chon_tieu_chi')}></ButtonIcon>
                    <Typography style={{fontWeight: 700, fontSize: 14, color: '#3E85F7'}}>{t('bo_loc')}:</Typography>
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
                        dataOption={jobOptions}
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
                <Box width={220}>
                    <SelectFieldSearch
                        name='rate'
                        error=''
                        control={control}
                        label={t('trang_thai_danh_gia')}
                        placeholder={t('chon_trang_thai_danh_gia')}
                        value={rate}
                        setValue={setRate}
                        dataOption={rates}
                    />
                </Box>
                {/* Điều kiện lọc */}
                {checkedOptionFilter.includes(filterValue.implement) && <Box width={220}>
                    <SelectFieldSearch
                        name='implement'
                        error=''
                        control={control}
                        label={t('nguoi_thuc_hien')}
                        placeholder={t('chon_nguoi_thuc_hien')}
                        value={implement}
                        setValue={setimplement}
                        dataOption={usersData}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                    />
                </Box>
                }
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
                {checkedOptionFilter.includes(filterValue.deadline) && <Box width={220}>
                    <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400}}>{t('deadline')}</Typography>
                    <RangeDateCustomize
                        value={deadline}
                        onChange={setDeadline}
                        placeHolder={t('chon_deadline')}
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

export default FilterJobWaitingForRate;