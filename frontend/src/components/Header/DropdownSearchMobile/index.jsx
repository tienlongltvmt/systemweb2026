import React, { useState } from 'react';
import { Popover, IconButton, Typography, Box, TextField } from '@material-ui/core';
import useStyles from './styles';
import { useHistory } from 'react-router-dom';
import { getListApplicationDefault, getUserInfoAruze } from '@commons/storage';
import clsx from 'clsx';
import { useDispatch } from 'react-redux';
import SearchIcon from '@material-ui/icons/Search';
import CloseIcon from '@material-ui/icons/Close';
import icons from '@assets/icon';

const DropdownSearchMobile = ({ handleClickSearch, handleChangeSearch, handlePressKey,value }) => {
    const classes = useStyles();
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const onChange = (e) => handleChangeSearch(e);
    return (
        <div>
            <IconButton
                edge="end"
                aria-label="account of current user"
                aria-haspopup="true"
                className={clsx(classes.iconNotificationStyles, {
                    [classes.iconChecked]: anchorEl,
                })}
                onClick={handleClick}
            >
                {!open ? (
                    <SearchIcon style={{ width: 20, height: 20 }} />
                ) : (
                    <CloseIcon style={{ width: 20, height: 20 }} />
                )}
            </IconButton>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
                classes={{ paper: classes?.containerPopover }}
            >
                <Box
                    className={classes?.boxHeader}
                    sx={{
                        position: 'relative',
                        mt: '10px',
                        '&::before': {
                            backgroundColor: 'white',
                            content: '""',
                            display: 'block',
                            position: 'absolute',
                            width: 12,
                            height: 12,
                            top: -6,
                            transform: 'rotate(45deg)',
                            left: 'calc(50% - 6px)',
                        },
                    }}
                >
                    <TextField
                        value={value}
                        placeholder="Tìm kiếm"
                        InputProps={{
                            startAdornment: (
                                <img
                                    position="start"
                                    src={icons.search}
                                    alt=""
                                    onClick={handleClickSearch}
                                />
                            ),
                        }}
                        className={classes.searchBtn}
                        onChange={onChange}
                        onKeyPress={handlePressKey}
                    />
                </Box>
            </Popover>
        </div>
    );
};

export default DropdownSearchMobile;
