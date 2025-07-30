import React, { useState } from 'react';
import { Tooltip, Button, Box, Grid, Popover, Typography } from '@material-ui/core';
import useStyles from './styles';
import * as _ from 'lodash';
import IconEmoji from '@assets/iconEmoji';
import { listIcons } from '../data';
import SentimentSatisfiedSharpIcon from '@material-ui/icons/SentimentSatisfiedSharp';
import { setListIconUsedStorage } from '@commons/storage';

import './emoji.scss';
import { useTranslation } from 'react-i18next';

const PopoverIcon = (props) => {
    const { handleSelected, id_f, listIconUsed = [], setListIconUsed } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const [anchorEl, setAnchorEl] = React.useState(null);

    const handleClick = (event) => {
        const domComment = document.getElementById(id_f);
        domComment.focus();
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleClickIcon = (item) => {
        let currentLists = [...listIconUsed];
        if (currentLists?.length > 0) {
            listIconUsed.unshift(item);
            const listShows = listIconUsed.splice(0, 24);

            setListIconUsed(_.uniqBy(listShows, 'id'));
            setListIconUsedStorage(listShows);
        } else {
            let array = [];
            array.unshift(item);
            setListIconUsed(array);
            setListIconUsedStorage(array);
        }
        handleSelected(item);
        setAnchorEl(false);
    };

    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    return (
        <div
            style={{
                display: 'flex',
                justifyContent: 'flex-end',
                alignItems: 'flex-end',
                alignSelf: 'flex-end',
            }}
        >
            <Tooltip title={t('chen_bieu_tuong_cam_xuc')} placement='top'>
                <div className={classes.divIcon}>
                    <SentimentSatisfiedSharpIcon
                        onClick={handleClick}
                        className={classes.IconClick}
                        arrow
                    />
                </div>
            </Tooltip>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                classes={{ paper: classes.customWidth }}
            >
                <Box className={classes.boxItem}>
                    <Typography className={classes.title}>{t('gan_day')}</Typography>
                    <Grid item container>
                        {listIconUsed?.length > 0
                            ? listIconUsed.map((item) => {
                                  return (
                                      <Grid
                                          className={classes.boxIconEmoji}
                                          xs={1.5}
                                          md={1.5}
                                          onClick={() => handleClickIcon(item)}
                                      >
                                          <img
                                              src={IconEmoji[item.id]}
                                              className={classes.iconEmoji}
                                          />
                                      </Grid>
                                  );
                              })
                            : null}
                    </Grid>
                </Box>
                <Box className={classes.boxItem}>
                    <Typography className={classes.title}>{t('cam_xuc')}</Typography>
                    <Grid item container>
                        {listIcons.map((item) => {
                            return (
                                <Grid
                                    className={classes.boxIconEmoji}
                                    xs={1.5}
                                    md={1.5}
                                    onClick={() => handleClickIcon(item)}
                                >
                                    <img src={IconEmoji[item.id]} className={classes.iconEmoji} />
                                </Grid>
                            );
                        })}
                    </Grid>
                </Box>
            </Popover>
        </div>
    );
};

export default PopoverIcon;
