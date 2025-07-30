import icons from "@assets/icon";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import TextFieldDefault from "@commons/TextFieldDefault";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import Popover from '@mui/material/Popover';
import React, { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Checkbox } from '@material-ui/core';
import { commonApi } from "@services/apis/common";
import { getUserInfoAruze } from '@commons/storage';
import { getListEmployeeApi } from '@services/apis/assignCode';
import { searchApi } from "@services/apis/search";
import * as _ from 'lodash';
import InputSearchComponent from "@commons/InputSearchComponent";
import AutoSelect from "@commons/AutoSelect";
import { formatDataValueToId } from '@constants/shared';
import { useTranslation } from "react-i18next";

const filterValue = {
    assign: 1,
    implement: 2,
    state: 3
}

const filterOptions = [
    {
        id: filterValue.assign,
        label: 'nguoi_giao'
    },
    {
        id: filterValue.implement,
        label: 'nguoi_thuc_hien'
    },
    {
        id: filterValue.state,
        label: 'trang_thai'
    }
]
const stateOptions =
    [
        {
            id: 1,
            value: 1,
            label: 'cho_tiep_nhan',
            key: 'started'
        },
        {
            id: 2,
            value: 2,
            label: 'can_tiep_nhan',
            key: 'need_receive'
        },
        {
            id: 3,
            value: 3,
            label: 'cho_xac_nhan_hoan_thanh',
            key: 'waiting_done'
        },
        {
            id: 4,
            value: 4,
            label: 'dang_thuc_hien',
            key: 'doing'
        },
        {
            id: 5,
            value: 5,
            label: 'thuc_hien_lai',
            key: 'refuse_done'
        },
        {
            id: 6,
            value: 6,
            label: 'da_hoan_thanh',
            key: 'closed'
        },
        {
            id: 7,
            value: 7,
            label: 'da_luu_tru',
            key: 'save_request_request'
        },
        {
            id: 8,
            value: 8,
            label: 'da_huy',
            key: 'flag_cancel'
        },
        {
            id: 9,
            value: 9,
            label: 'da_tu_choi',
            key: 'flag_reject'
        },
        {
            id: 10,
            value: 10,
            label: 'ban_nhap',
            key: 'draft'
        },
    ]



const FilterJobCommon = props => {
    const { t } = useTranslation();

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
    //fitler
    const [assign, setAssign] = useState('');
    const [implement, setimplement] = useState('');
    const [state, setState] = useState(stateOptions.filter(val => val.id !== 6 && val.id !== 8 && val.id !== 9));
    const [usersData, setUsersData] = useState([]);

    useEffect(() => {
        const condition = {
            keyword: contentSearch,
            create_uid: assign ? assign.id : undefined,
            user_id: implement ? implement.id : undefined,
            status: state?.length > 0 ? state.map(val => val.key) : undefined
        }
        setFilterCondition(condition);
    },[contentSearch, assign, implement, state])
    

    // Lấy thông tin dự án, user
    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'implement' || fieldName === 'assign') {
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
    useEffect(() => {
        // User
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

    const hanchangeRangeCreateDate = (key, value) => {
        if (value && value.length === 2) setCreateDate([`${value[0]}`, `${value[1]}`]);
        else setCreateDate([])
    }

    const hanchangeRangeDeadline = (key, value) => {
        if (value && value.length === 2) setDeadline([`${value[0]}`, `${value[1]}`]);
        else setDeadline([])
    }

    // flexible attribute values
    const handleSetState = (value, item) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(stateOptions);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
           return setState(stateOptions);
        }

        if(item?.id === 0 && isEqual){
            return setState([]);
        }
        setState(value);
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
                                <ListItemText id={labelId} primary={value.label} />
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
                {/* <ButtonIcon iconSvg={icons.settingIcon} onClick={handleClick} titleTooltip='{t('lua_chon_tieu_chi')}'></ButtonIcon>
                <Typography style={{fontWeight: 700, fontSize: 14, color: '#3E85F7'}}>Bộ lọc:</Typography> */}
                {/* Điều kiện lọc */}
                {checkedOptionFilter.includes(filterValue.assign) && <Box width={220}>
                    <SelectFieldSearch
                        name='assign'
                        error=''
                        control={control}
                        label={t('nguoi_giao')}
                        placeholder={t('chon_nguoi_giao')}
                        value={assign}
                        setValue={setAssign}
                        dataOption={usersData}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                    />
                </Box>
                }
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
                {checkedOptionFilter.includes(filterValue.state) && <Box width={220}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>{t('trang_thai')}</Typography>
                        <AutoSelect
                            dataOption={ stateOptions }
                            listSelected={state}
                            setListSelected={(value, item) => handleSetState(value, item)}
                            placeholder={t('chon_trang_thai')}
                            handleChangeSearch={() => {}} />
                    </div>
                    {/* <SelectFieldSearch
                        name='state'
                        error=''
                        control={control}
                        label='Trạng thái'
                        placeholder='Chọn trạng thái'
                        value={state}
                        setValue={setState}
                        dataOption={stateOptions}
                    /> */}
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

export default FilterJobCommon;