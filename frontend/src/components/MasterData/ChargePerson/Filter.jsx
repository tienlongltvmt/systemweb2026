import icons from "@assets/icon";
import ButtonContainer from "@commons/Button/ButtonContainer";
import ButtonIcon from "@commons/Button/ButtonIcon";
import InputSearchComponent from "@commons/InputSearchComponent";
import { RangeDateCustomize } from "@commons/RangeDateSelect";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from '@commons/storage';
import TextFieldDatePicker from "@commons/TextFieldDatePicker";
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
import { commonApi } from "@services/apis/common";
import { getListDepartmentApi } from "@services/apis/department";
import { searchApi } from "@services/apis/search";
import { getListCategoryV2 } from "@services/apis/workflow";
import React, { useEffect, useState } from "react";
import moment from "moment";
import { useForm } from 'react-hook-form';
import useStyles from './styles';

const filterOptions = []

export const statusEfficiencyOptions = [
    {
        id: 1,
        label: 'Tất cả',
        key: undefined
    },
    {
        id: 2,
        label: 'Hiệu lực',
        key: true
    },
    {
        id: 3,
        label: 'Hết hiệu lực',
        key: false
    }
]


const Filter = props => {
    const { setCheckedOptionFilter, checkedOptionFilter, setFilterCondition, handSearch } = props;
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
    const [createDate, setCreateDate] = useState([]);
    const [statusEfficiency, setStatusEfficiency] = useState(statusEfficiencyOptions[1]);
    const [contentSearch, setContentSearch] = useState('');

    useEffect(() => {
        const condition = {
            keyword: contentSearch,
            create_date: createDate && createDate.length > 0 ? createDate.map(val => val.format('YYYY-MM-DD')) : undefined,
            active: statusEfficiency ? statusEfficiency.key : undefined,
        }
        setFilterCondition(condition);
    }, [statusEfficiency, contentSearch, createDate])

    // Lấy thông tin 
    useEffect(() => {
        //lấy thông tin ban đầu
    }, [])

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
                <Box display='flex' pt={2}>
                    <ButtonIcon iconSvg={icons.settingIcon} onClick={handleClick} titleTooltip='Lựa chọn tiêu chí'></ButtonIcon>
                    <Typography style={{ fontWeight: 700, fontSize: 14, color: '#3E85F7', marginLeft: 12 }}>Bộ lọc:</Typography>
                </Box>
                <Box width={220}>
                    <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>Ngày tạo</Typography>
                    <RangeDateCustomize
                        value={createDate}
                        onChange={setCreateDate}
                        placeHolder='Chọn ngày tạo'
                    />
                    {/* <TextFieldDatePicker
                        id="create_date"
                        title="Thời gian"
                        placeholder="DD/MM/YY"
                        control={control}
                        FormatDateConfig="DD/MM/YYYY"
                        setValue={setCreateDate}
                        name="create_date"
                        error=''
                        selectTimeStamp
                        value={createDate}
                    /> */}
                </Box>
                <Box width={220}>
                    <SelectFieldSearch
                        name='statusEfficiency'
                        error=''
                        control={control}
                        label='Trạng thái hiệu lực'
                        placeholder='Chọn trạng thái hiệu lực'
                        value={statusEfficiency}
                        setValue={setStatusEfficiency}
                        dataOption={statusEfficiencyOptions}
                    />
                </Box>
                <Box width={220}>
                    <InputSearchComponent
                        name='contentSearch'
                        error=''
                        control={control}
                        title='Nhập nội dung tìm kiếm'
                        placeholder='Nhập nội dung tìm kiếm'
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
                        style={{ backgroundColor: 'rgb(247, 194, 69)', width: 150, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                        title='Tìm kiếm'></ButtonContainer>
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

export default Filter;