import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Divider } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DialogComponent from '@helpers/DialogComponent';
import iconLoading from '@assets/icon/iconLoading.svg';
import { connect, useSelector, useDispatch } from 'react-redux';
import { useTranslation } from 'react-i18next';

const LoadingHelper = (props) => {
    const classes = useStyles();
    const { openDialog, dialogTitle, onCloseDialog } = props;
    const statusWork = useSelector((state) => state.work.status);
    const { isLoading } = statusWork;
    const { t } = useTranslation();

    return (
        <>
            <DialogComponent
                openDialog={openDialog}
                onCloseDialog={onCloseDialog}
                onClickSave={onCloseDialog}
                noDialogHeader
                {...props}
            >
                {
                    <Box className={classes.container}>
                        <h2 style={{ fontSize: 18, margin: 4 }}>
                            {t('vui_long_cho_trong_giay_lat')}
                        </h2>
                        <h3>{dialogTitle}</h3>
                        <div
                            style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                        >
                            <img
                                className={classes.imageShow}
                                src={iconLoading}
                                alt="icon"
                                width={200}
                                height={160}
                            />
                        </div>
                    </Box>
                }
            </DialogComponent>
        </>
    );
};
export default compose(memo)(LoadingHelper);
