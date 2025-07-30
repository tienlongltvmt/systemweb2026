import React, { useState } from 'react';
import { Popover, IconButton, Typography, Box, Grid, Tooltip } from '@material-ui/core';
import useStyles from './styles';
import { useHistory } from 'react-router-dom';
import { PATH_ROUTE } from '@constants/pathRoute';
import { icons } from '@assets/index.jsx';
import {
    getListApplicationDefault,
    getToken,
    getTokenAzure,
    getUserInfoAruze,
    setListApplication,
} from '@commons/storage';
import { keyIcon, keyIconChecked, listKeyRidrect } from '../contants';
import clsx from 'clsx';
import iconMenu from '@assets/iconMenu';
import { useDispatch } from 'react-redux';
import iconMenuChecked from '@assets/IconMenuChecked';
import EventAvailableIcon from '@material-ui/icons/EventAvailable';
import { actionExpandCollapse } from '@services/actions/common';

const ListApplication = ({ menuActive }) => {
    const token = getTokenAzure();
    const classes = useStyles();
    const dispatch = useDispatch();
    const userInfoAzure = getUserInfoAruze();
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    const history = useHistory();
    const dataView = getListApplicationDefault();
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleChangeMenuType = (application) => {
        const { code } = application;
        // Nếu là help thì mặc định là expand, vì default router cho tin tức mặc định là có child trang nhất nên cũng để mặc định là expand
        if (code === 'help' || code === 'news') dispatch(actionExpandCollapse({ status: true }));

        if (application?.external) {
            const path =
                code === 'ems'
                    ? `${application?.default_menu_path.slice(1)}#${token}`
                    : application?.default_menu_path.slice(1);

            console.log(path, 'path');
            if (application?.newtab) window.open(`${process.env.REDIRECT_URL}${path}`, '_blank');
            else {
                window.location.assign(`${process.env.REDIRECT_URL}${path}`);
            }
        } else {
            history.push(application?.default_menu_path);
        }
    };

    return (
        <div>
            <Tooltip title={'Danh sách ứng dụng'}>
                <IconButton
                    edge='end'
                    aria-label='account of current user'
                    aria-haspopup='true'
                    className={clsx(classes.iconNotificationStyles, {
                        [classes.iconChecked]: anchorEl,
                    })}
                    onClick={handleClick}
                >
                    <img src={iconMenu.ICON_APPLICATION} width={20} height={20} />
                </IconButton>
            </Tooltip>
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
                    <Box>
                        <Typography className={classes.titleGroup}>Danh sách ứng dụng</Typography>
                    </Box>
                    <Grid container>
                        {Array.isArray(dataView) && dataView?.length > 0
                            ? dataView.map((item) => {
                                  const { name = '', code = '' } = item;
                                  const nameIcon = keyIcon[code];
                                  const nameIconChecked = keyIconChecked[code];
                                  const isChecked =
                                      menuActive?.code && menuActive?.code === code ? true : false;
                                  return (
                                      <Grid
                                          className={classes.boxDetail}
                                          onClick={() => handleChangeMenuType(item)}
                                          xs={4}
                                          md={4}
                                      >
                                          <div
                                              className={clsx(classes.divIcon, {
                                                  [classes.checked]: isChecked,
                                              })}
                                          >
                                              <img
                                                  src={
                                                      isChecked
                                                          ? icons[nameIconChecked]
                                                          : icons[nameIcon]
                                                  }
                                                  alt=''
                                                  className={classes.iconStyle}
                                              />
                                          </div>
                                          <Typography className={classes.textApplication}>
                                              {name}
                                          </Typography>
                                      </Grid>
                                  );
                              })
                            : null}
                    </Grid>
                </Box>
            </Popover>
        </div>
    );
};

export default ListApplication;
