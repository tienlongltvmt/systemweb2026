import { Box, Tooltip, Typography } from '@material-ui/core';
import React, { useState } from 'react';
import { listEmojis } from '../data';
import useStyles from './styles';

const EmojiRating = (props, ref) => {
    const { value, name } = props;
    const classes = useStyles();
    return (
        <Box>
            <Box className={classes.rootEmoji}>
                {listEmojis[name].map((item) => {
                    const checked = value === item?.id;
                    return (
                        <>
                            <Tooltip title={item?.title} placement='top' className=''>
                                <img
                                    src={checked ? item.src_checked : item.src}
                                    className={classes.emoji}
                                />
                            </Tooltip>
                        </>
                    );
                })}
            </Box>
            <Typography className={classes.valueRating} style={{ padding: '6px 0' }}>
                {listEmojis[name].find((item) => item.id === value)?.title}
            </Typography>
        </Box>
    );
};

export default EmojiRating;
