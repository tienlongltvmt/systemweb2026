import ButtonOutLine from "@commons/Button/ButtomOutline";
import { Box, Button, Grid } from '@material-ui/core';
import React, { useState } from "react";
import useStyles from './styles';
import {columns} from './colums'
import Popover from '@mui/material/Popover';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import { Checkbox } from '@material-ui/core';
import ButtonBase from "@components/MasterData/ButtonBase";
import { axiosBodyToAPI } from "@services/axiosServices";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as Yup from 'yup';
import CustomizedDialogs from "@commons/CustomizedDialogs";
import { getUserInfoAruze } from "@commons/storage";
import TextFieldDefault from "@commons/TextFieldDefault";
import ButtonContainer from "@commons/Button/ButtonContainer";
import { API_END_POINT } from "@services/types/apiEndPoint";
import { handleSetListColumnChecked } from "@constants/shared";

const validate = Yup.object().shape({
    codeInvestor: Yup.string()
    .typeError('Nhập mã chủ đầu tư')
    .required('Nhập mã chủ đầu tư'),
    nameInvestor: Yup.string()
    .typeError('Nhập tên chủ đầu tư')
    .required('Nhập tên chủ đầu tư'),
});

const ActionInvestor = props => {
    const { checkedColumns, setCheckedColumns, handlePopupOpenActive, handlePopupOpenUnActive } = props;
    const classes = useStyles();
    const [openCreate, setOpenCreate] = React.useState(false);
    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const onClickCreate = () => {
        setOpenCreate(true)
    }

    const Content = () => {
        const {
            formState: { errors },
            handleSubmit,
            setValue,
            control,
        } = useForm({
            resolver: yupResolver(validate),
        });
        const userInfo = getUserInfoAruze();
        const [codeInvestor, setCodeInvestor] = useState('');
        const [nameInvestor, setNameInvestor] = useState('');

        const handleAction = () => {
            const param = {
                login: userInfo.login,
                params: {
                    values: {
                        codeInvestor: codeInvestor || undefined,
                        nameInvestor: nameInvestor || undefined
                    }
                }
            }
            axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/abc/abc`, param).then(res => {
                if(res?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(res?.data?.result?.MESSAGE?.length > 0 ? res?.data?.result?.MESSAGE[0] : 'Tạo mới chủ đầu tư thành công')
                    setOpenCreate(false);
                    setReloadCreate(true);
                }
                else {
                    toastFail(res?.data?.result?.MESSAGE?.length > 0 ? res?.data?.result?.MESSAGE[0] : 'Đã có lỗi xảy ra')
                }
            }).catch(err => {
                toastFail('Đã có lỗi xảy ra')
            })
            .finally(() => {
            })
        }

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
                    <Box display='flex' style={{ gap: 16 }} alignItems='center' pt={1}>
                        <Box width={350}>
                            <TextFieldDefault
                                require
                                isNoLabel={false}
                                title="Mã chủ đầu tư"
                                placeholder="Nhập mã chủ đầu tư"
                                control={control}
                                name="codeInvestor"
                                error={_.get(errors, 'codeInvestor', '')}
                                value={codeInvestor}
                                setValue={setCodeInvestor}
                            />
                        </Box>
                        <Box width={350}>
                            <TextFieldDefault
                                require
                                isNoLabel={false}
                                title="Tên chủ đầu tư"
                                placeholder="Nhập tên chủ đầu tư"
                                control={control}
                                name="nameInvestor"
                                error={_.get(errors, 'nameInvestor', '')}
                                value={nameInvestor}
                                setValue={setNameInvestor}
                            />
                        </Box>
                    </Box>
                </Box>

                <Box display="flex" justifyContent="flex-end" padding={' 0 12px 12px 12px'}>
                    <ButtonContainer
                        onClick={() => setOpenCreate(false)}
                        style={{ backgroundColor: '#D6D6D6', width: 80, color: '#343434', fontWeight: 500, fontSize: '14px',height:36}}
                        title="Hủy bỏ"
                    />
                    <Button
                        style={{ backgroundColor: '#007FFF', width: 90, color: '#343434', fontWeight: 500, fontSize: '14px', marginLeft: 8 , height:36, borderRadius: 10}}
                        type="submit">Tạo mới
                    </Button>
                </Box>
            </Box>
            </form>
        );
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

    return (
        <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box>
                <Grid container className={classes.container}>
                {/* <ButtonBase
                    title='Tạo mới' 
                    onClick={onClickCreate} />
                <ButtonBase
                        onClick={handlePopupOpenActive}
                        title='Mở hiệu lực'></ButtonBase>
                <ButtonBase
                        onClick={handlePopupOpenUnActive}
                        title='Hết hiệu lực'></ButtonBase> */}
                </Grid>

            </Box>
            <Box>
                <Grid container className={classes.container}>
                <ButtonOutLine
                    onClick={handleClick}
                    style={{ fontWeight: 500, fontSize: '14px' }}
                    title='Hiển thị cột' />
                </Grid>
            </Box>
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
            <CustomizedDialogs open={openCreate} setOpen={setOpenCreate} title='Tạo mới chủ đầu tư' content={<Content />} />
        </Box>
    )
}

export default ActionInvestor;