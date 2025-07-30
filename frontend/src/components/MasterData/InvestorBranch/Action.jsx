import ButtonOutLine from "@commons/Button/ButtomOutline";
import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from "@commons/storage";
import TextFieldDefault from "@commons/TextFieldDefault";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, Checkbox, Typography } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import * as Yup from 'yup';
import { columns } from './colums';
import useStyles from './styles';

const validate = Yup.object().shape({
    code: Yup.string()
        .typeError('Nhập mã chi nhánh')
        .required('Nhập mã chi nhánh'),
    name: Yup.string()
        .typeError('Nhập tên chi nhánh')
        .required('Nhập tên chi nhánh'),
    investor: Yup.object()
        .typeError('Chọn chủ đầu tư')
        .required('Chọn chủ đầu tư'),
    city: Yup.string()
        .typeError('Nhập tỉnh/thành phố')
        .required('Nhập tỉnh/thành phố'),
    district: Yup.string()
        .typeError('Nhập quận/huyện')
        .required('Nhập quận/huyện'),
    commune: Yup.string()
        .typeError('Nhập phường/xã')
        .required('Nhập phường/xã'),
    address: Yup.string()
        .typeError('Nhập số nhà,đường...')
        .required('Nhập số nhà, đường'),
});

const Action = props => {
    const { checkedColumns, setCheckedColumns, changeEfficiency } = props;
    const classes = useStyles();
    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [openCreate, setOpenCreate] = React.useState(false);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'colums-job' : undefined;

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
                {columns.filter(val => val.sticky !== true).map((value) => {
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
                                <ListItemText id={labelId} primary={value.title} />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>
        )
    }
    ////////////////////////////////////////

    const Content = () => {
        const {
            formState: { errors },
            handleSubmit,
            control,
        } = useForm({
            resolver: yupResolver(validate),
        });
        const userInfo = getUserInfoAruze();
        const [isSearching, setIsSearching] = useState(false);
        const [code, setCode] = useState('');
        const [name, setName] = useState('');
        const [investor, setInvestor] = useState('');
        const [listInvestor, setListInvestor] = useState([]);
        const [listInvestorOrigin, setListInvestorOrigin] = useState([]);
        const [valueTextSearchInvestor, setValueTextSearchInvestor] = useState('');

        const [city, setCity] = useState('');
        const [district, setDistrict] = useState('');
        const [commune, setCommune] = useState('');
        const [address, setAddress] = useState('');

        const handleAction = () => { }

        return (
            <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(handleAction)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
            >
                <Box height='370px' width='800px'>
                    <Box height='335px' overflow='auto'>
                        <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1}>
                            <Box width={350}>
                                <TextFieldDefault
                                    require
                                    title="Mã chi nhánh"
                                    placeholder="Nhập mã chi nhánh"
                                    control={control}
                                    name="code"
                                    error={_.get(errors, 'code', '')}
                                    value={code}
                                    setValue={setCode}
                                />
                            </Box>
                            <Box width={350}>
                                <TextFieldDefault
                                    require
                                    title="Tên chi nhánh"
                                    placeholder="Nhập tên chi nhánh"
                                    control={control}
                                    name="name"
                                    error={_.get(errors, 'name', '')}
                                    value={name}
                                    setValue={setName}
                                />
                            </Box>
                        </Box>

                        <Box width={350} py={1}>
                            <SelectFieldSearch
                                require
                                name='investor'
                                error={_.get(errors, 'investor', '')}
                                control={control}
                                label='Chủ đầu tư'
                                placeholder='Chọn chủ đầu tư'
                                value={investor}
                                setValue={setInvestor}
                                dataOption={isSearching ? listInvestor : listInvestorOrigin}
                                onChangeSearch={value => setValueTextSearchInvestor(value?.inputValue || '')}
                            />
                        </Box>
                        <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>Địa chỉ</Typography>
                        <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1}>
                            <Box width={350}>
                                <TextFieldDefault
                                    isNoLabel={true}
                                    require
                                    title="Tỉnh/Thành phố"
                                    placeholder="Nhập tỉnh/thành phố"
                                    control={control}
                                    name="city"
                                    error={_.get(errors, 'city', '')}
                                    value={city}
                                    setValue={setCity}
                                />
                            </Box>
                            <Box width={350}>
                                <TextFieldDefault
                                    isNoLabel={true}
                                    require
                                    title="Quận/Huyện"
                                    placeholder="Nhập quận/huyện"
                                    control={control}
                                    name="district"
                                    error={_.get(errors, 'district', '')}
                                    value={district}
                                    setValue={setDistrict}
                                />
                            </Box>
                        </Box>

                        <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1}>
                            <Box width={350}>
                                <TextFieldDefault
                                    isNoLabel={true}
                                    require
                                    title="Phường/Xã"
                                    placeholder="Nhập phường/xã"
                                    control={control}
                                    name="commune"
                                    error={_.get(errors, 'commune', '')}
                                    value={commune}
                                    setValue={setCommune}
                                />
                            </Box>
                            <Box width={350}>
                                <TextFieldDefault
                                    isNoLabel={true}
                                    require
                                    title="Địa chỉ"
                                    placeholder="Số nhà,đường,..."
                                    control={control}
                                    name="address"
                                    error={_.get(errors, 'address', '')}
                                    value={address}
                                    setValue={setAddress}
                                />
                            </Box>
                        </Box>
                    </Box>

                    <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
                        <ButtonContainer
                            onClick={() => setOpenCreate(false)}
                            style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px', height: 36 }}
                            title="Hủy bỏ"
                        />
                        <Button
                            style={{ backgroundColor: '#007FFF', width: 90, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8, height: 36, borderRadius: 10 }}
                            type="submit">Tạo mới
                        </Button>
                    </Box>
                </Box>
            </form>
        );
    };

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box style={{ display: 'flex', gap: 8 }}>
                {/* <ButtonContainer
                    title='Tạo mới'
                    style={{
                        backgroundColor: '#D8D8D8;',
                        height: 36,
                        width: 150,
                        outline: 'none',
                        border: 'none',
                        borderRadius: 10,
                        padding: '10px 16px',
                        margin: '4px 0'
                    }}
                    onClick={() => setOpenCreate(true)}
                />
                <ButtonContainer
                    title='Mở hiệu lực'
                    style={{
                        backgroundColor: '#D8D8D8;',
                        height: 36,
                        width: 150,
                        outline: 'none',
                        border: 'none',
                        borderRadius: 10,
                        padding: '10px 16px',
                        margin: '4px 0'
                    }}
                    onClick={() => changeEfficiency(true)}
                />
                <ButtonContainer
                    title='Hết hiệu lực'
                    style={{
                        backgroundColor: '#D8D8D8;',
                        height: 36,
                        width: 150,
                        outline: 'none',
                        border: 'none',
                        borderRadius: 10,
                        padding: '10px 16px',
                        margin: '4px 0'
                    }}
                    onClick={() => changeEfficiency(false)}
                /> */}
            </Box>
            <ButtonOutLine
                onClick={handleClick}
                style={{ fontWeight: 500, fontSize: '14px' }}
                title='Hiển thị cột' />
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
                <Options checked={checkedColumns} setChecked={setCheckedColumns} />
            </Popover>
            <CustomizedDialogs open={openCreate} setOpen={setOpenCreate} title='Tạo mới chi nhánh chủ đầu tư' content={<Content />} />
        </Box>
    )
}

export default Action;