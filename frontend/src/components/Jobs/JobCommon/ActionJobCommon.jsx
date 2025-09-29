import icons from '@assets/icon';
import Button from '@newCommon/Button';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useState } from 'react';
import useStyles from './styles';
import { useTranslation } from 'react-i18next';

const ActionJobCommon = (props) => {
    const { handAccept, selected } = props;

    const { t } = useTranslation();
    const classes = useStyles();

    return (
        <Box className={classes.containerAction}>
            <Box style={{ display: 'flex', gap: 5, alignItems: 'center'}}>
                <Typography style={{ fontSize: 20, color: '#151515', fontWeight: 600 }}>Danh sách công việc</Typography>
                {selected.length > 0 &&
                    <Button
                        size='small'
                        variant='outline'
                        width={160}
                        height={40}
                        backgroundColor={'#337FBF'}
                        textColor={'#fff'}
                        icon={icons.checkRead}
                        onClick={handAccept}>
                        <p className={classes.textButton} style={{ fontSize: 16 }}>{t('nhan_viec')}</p>
                    </Button>
                }
            </Box>
        </Box>
    );
};

export default ActionJobCommon;
