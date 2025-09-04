import { Box, Typography } from '@material-ui/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router';
import useStyles from './styles';

const AdditionalInfo = (props) => {
    const { dataSource, setDataSource } = props;
    const classes = useStyles();
    const { id } = useParams();
    const { t } = useTranslation();
    return (
        <Box className={classes.root}>
            <Box className={classes.boxContainer}>
                <Typography className={classes.titleItem}>{t('muc_do_uu_tien')}:</Typography>
                <Typography classNames={classes.valueItem}>
                    {dataSource?.default_urgency?.find((item) => item?.active)?.name}
                </Typography>
            </Box>
            <Box className={classes.boxContainer}>
                <Typography className={classes.titleItem}>
                    {t('ly_do_khan_cap')}:
                </Typography>
                <Typography classNames={classes.valueItem}>
                    {dataSource?.urgency_reason}
                </Typography>
            </Box>
            <Box className={classes.boxContainer}>
                <Typography className={classes.titleItem}>
                    {t('muc_do_quan_trong')}:
                </Typography>
                <Typography classNames={classes.valueItem}>
                    {dataSource?.default_impact?.find((item) => item?.active)?.name}
                </Typography>
            </Box>
        </Box>
    );
};
export default AdditionalInfo;
