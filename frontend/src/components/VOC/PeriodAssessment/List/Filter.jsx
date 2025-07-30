import icons from '@assets/icon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';

const filterValue = {
    level: 1,
    user: 2,
};

const listStatus = [
    {
        id: 1,
        value: 1,
        label: 'chua_bat_dau',
        key: 'new',
    },
    {
        id: 2,
        value: 2,
        label: 'dang_thiet_lap',
        key: 'setting',
    },
    {
        id: 3,
        value: 3,
        label: 'dang_thuc_hien',
        key: 'in_progress',
    },
    {
        id: 4,
        value: 4,
        label: 'da_dong',
        key: 'closed',
    },
    {
        id: 5,
        value: 5,
        label: 'da_huy',
        key: 'cancel',
    },
];

const filterOptions = [];

const Filter = (props) => {
    const { setCheckedOptionFilter, checkedOptionFilter, setFilterCondition, handSearch } = props;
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
    const [createDate, setCreateDate] = useState('');
    const [status, setStatus] = useState('');
    const [contentSearch, setContentSearch] = useState('');

    useEffect(() => {
        const condition = {
            keyword: contentSearch,
            state: status ? [status?.key] : undefined,
            period_date: createDate ? moment(createDate).format('YYYY-MM') : undefined,
        };
        setFilterCondition(condition);
    }, [createDate, status, contentSearch]);

    // Lấy thông tin
    useEffect(() => {
        //lấy thông tin ban đầu
    }, []);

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
                        titleTooltip={t('lua_chon_tieu_chi')}
                    ></ButtonIcon>
                    <Typography
                        style={{ fontWeight: 700, fontSize: 14, color: '#3E85F7', marginLeft: 12 }}
                    >
                        {t('bo_loc')}:
                    </Typography>
                </Box>

                <Box width={220}>
                    {/* <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>Thời gian</Typography>
                    <RangeDateCustomize
                        value={createDate}
                        onChange={setCreateDate}
                        placeHolder='Chọn thời gian'
                    /> */}
                    {/* <TextFieldDatePicker
                        id="deadline_date"
                        require
                        requireSignal
                        isNoLabel={false}
                        title="Thời gian"
                        placeholder="Chọn thời gian"
                        control={control}
                        setValue={setDate}
                        name="date"
                        error=''
                        selectTimeStamp
                        value={date}
                        minDate={new Date()}
                    /> */}
                    <TextFieldDatePicker
                        onlyMonthPicker
                        id="deadline_date"
                        title={t('thoi_gian')}
                        placeholder="DD/MM/YY"
                        control={control}
                        FormatDateConfig="MM/YYYY"
                        setValue={setCreateDate}
                        name="deadline_date"
                        error=""
                        selectTimeStamp
                        value={createDate}
                    />
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name="status"
                        error=""
                        control={control}
                        label={t('trang_thai')}
                        placeholder={t('chon_trang_thai')}
                        value={status}
                        setValue={setStatus}
                        dataOption={listStatus}
                    />
                </Box>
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

export default Filter;
