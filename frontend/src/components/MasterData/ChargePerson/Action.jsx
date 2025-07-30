import ButtonOutLine from "@commons/Button/ButtomOutline";
import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from "@commons/storage";
import TextFieldDefault from "@commons/TextFieldDefault";
import { handleSetListColumnChecked } from "@constants/shared";
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Button, Checkbox, Typography } from '@material-ui/core';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Popover from '@mui/material/Popover';
import { commonApi } from "@services/apis/common";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import * as Yup from 'yup';
import { columns } from './colums';
import useStyles from './styles';

const validate = Yup.object().shape({
    personCharge: Yup.object()
        .typeError('Chọn người phụ trách')
        .required('Chọn người phụ trách')
});

const Action = props => {
    const { checkedColumns, setCheckedColumns, changeEfficiency, onCreatePerson, hasCheckItem } = props;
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
            handleSetListColumnChecked(newChecked);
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
        const [personCharge, setPersonCharge] = useState('');
        const [listPersonCharge, setListPersonCharge] = useState([]);
        const [listPersonChargeOrigin, setListPersonChargeOrigin] = useState([]);
        const [valueTextPersonCharge, setValueTextPersonCharge] = useState('');

        const [email, setEmail] = useState('');

        const handleAction = () => {
            setOpenCreate(false);
            onCreatePerson({ user_id: personCharge?.id, email });
        }

        const getUsers = filter => {
            // User
            const payloadUsers = {
                data: {
                    login: userInfo.login,
                    params: {
                        limit: 100,
                        page: 1,
                        name: filter?.name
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
                        label: val?.name && val?.email ? `${val.name} (${val.email})` : val.name,
                        email: val?.email,
                    }
                    return temp;
                });
                setListPersonCharge(lstUsers);
                if (!filter?.isSearching) setListPersonChargeOrigin(lstUsers);
            })
        }

        useEffect(() => {
            getUsers({});
        }, [])

        useEffect(() => {
            if (personCharge) setEmail(personCharge?.email)
        }, [personCharge])

        useEffect(() => {
            const timeOutId = setTimeout(() => {
                if (valueTextPersonCharge) setIsSearching(true);
                else setIsSearching(false);
                if (valueTextPersonCharge) {
                    getUsers({ name: valueTextPersonCharge, isSearching: true })
                }
            }, 1000);
            return () => clearTimeout(timeOutId);
        }, [valueTextPersonCharge]);

        return (
            <form
                autoComplete="off"
                role="presentation"
                onSubmit={handleSubmit && handleSubmit(handleAction)}
                onKeyPress={(e) => {
                    if (e.key === 'Enter') e.preventDefault();
                }}
            >
                <Box height='370px' width='715px'>
                    <Box height='335px' overflow='auto'>
                        <Box display='flex' alignItems='flex-start' style={{ gap: 16 }} pt={1}>
                            <Box width={350}>
                                <SelectFieldSearch
                                    require
                                    name='personCharge'
                                    error={_.get(errors, 'personCharge', '')}
                                    control={control}
                                    label='Người phụ trách'
                                    placeholder='Chọn người phụ trách'
                                    value={personCharge}
                                    setValue={setPersonCharge}
                                    dataOption={isSearching ? listPersonCharge : listPersonChargeOrigin}
                                    onChangeSearch={value => setValueTextPersonCharge(value?.inputValue || '')}
                                />
                            </Box>
                            <Box width={350}>
                                <TextFieldDefault
                                    disabled
                                    title="Email"
                                    placeholder="Chọn email"
                                    control={control}
                                    name="email"
                                    error={''}
                                    value={email}
                                    setValue={setEmail}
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
                <ButtonContainer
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
                    disabled={!hasCheckItem}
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
                    disabled={!hasCheckItem}
                    onClick={() => changeEfficiency(false)}
                />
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
            <CustomizedDialogs open={openCreate} setOpen={setOpenCreate} title='Tạo mới người phụ trách' content={<Content />} />
        </Box>
    )
}

export default Action;