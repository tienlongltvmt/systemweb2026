import React, { useEffect, useState } from 'react';
import { Box, Button, Grid, Input,Typography } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import CommonDialog from '@newCommon/Dialog';
import { useForm } from 'react-hook-form';
import icons from '@assets/icon';
import { LoadingHelper } from '@helpers/index';

function WorkAcceptDialog (props) {
    const {onCloseDialog, openDialog, onClickSaveReAssignment, isLoading } = props;
    const classes = useStyles();

    return (
        <CommonDialog
            open={openDialog}
            onClose={onCloseDialog}
            icon={icons.alertDialog}
            maxWidth="xs"
            primaryButton={{
                width: '110px',
                text: 'Xác nhận',
                variant: 'fill',
                onClick: onClickSaveReAssignment,
                disabled: false
            }}
            secondaryButton={{
                width: '110px',
                text: 'Đóng',
                variant: 'outline',
                onClick: () => onCloseDialog(),
                disabled: false
            }}
        >
            <LoadingHelper openDialog={isLoading} />
            <Box className={classes.container}>
                <Typography className={classes.textConfirm}>Bạn đang thực hiện nhận việc.</Typography>
                <Typography className={classes.textConfirm}>Vui lòng xác nhận.</Typography>
            </Box>

        </CommonDialog>
    );
}
export default compose(
    memo,
)(WorkAcceptDialog);