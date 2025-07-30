import ButtonOutLine from "@commons/Button/ButtomOutline";
import ButtonContainer from "@commons/Button/ButtonContainer";
import CustomizedDialogs from "@commons/CustomizedDialogs";
import SelectFieldSearch from "@commons/SelectFieldSearch";
import { getUserInfoAruze } from "@commons/storage";
import TextFieldDefault from "@commons/TextFieldDefault";
import { PATH_ROUTE } from "@constants/pathRoute";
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
import { useHistory } from "react-router";
import * as Yup from 'yup';
import { columns } from './colums';
import useStyles from './styles';

const validate = Yup.object().shape({
    personCharge: Yup.object()
        .typeError('Chọn người phụ trách')
        .required('Chọn người phụ trách')
});

const Action = props => {
    const { checkedColumns, setCheckedColumns, changeEfficiency, hasCheckItem } = props;
    const classes = useStyles();
    const history = useHistory();
    /////////////////////////////////////////////////Popover bộ lọc
    const [anchorEl, setAnchorEl] = React.useState(null);
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleChangePage = () => {
        history.push({
            pathname: `${PATH_ROUTE.createProfileType}`,
          });
    }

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
                    onClick={handleChangePage}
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
        </Box>
    )
}

export default Action;