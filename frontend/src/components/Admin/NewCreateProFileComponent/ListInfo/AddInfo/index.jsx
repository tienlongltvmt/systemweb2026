import React, { memo } from 'react';
import { Box, Grid } from '@material-ui/core';
import * as _ from 'lodash';
import useStyles from './styles';
import { TextFieldDefault } from '@helpers/';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
const AddInfo = (props) => {
    const classes = useStyles();
    const { control, isDisabled } = props;
    const { t } = useTranslation();

    const { id } = useParams();
    return (
        <Box className={classes.root}>
            <Grid md={4} xs={12}>
                <Box className={classes.boxSelectFiled}>
                    <TextFieldDefault
                        isNoLabel={false}
                        title={t('doi_tac')}
                        placeholder={t('doi_tac')}
                        control={control}
                        name="partner_name"
                        maxLength={250}
                        disabled={!isDisabled && id}
                    />
                </Box>
            </Grid>
            <Grid md={4} xs={12}>
                <Box className={classes.boxSelectFiled}>
                    <TextFieldDefault
                        isNoLabel={false}
                        title={t('don_vi_ky_hop_dong')}
                        placeholder={t('don_vi_ky_hop_dong')}
                        control={control}
                        name="contract_department_sign"
                        maxLength={250}
                        disabled={!isDisabled && id}
                    />
                </Box>
            </Grid>
            <Grid md={4} xs={12}>
                <Box className={classes.boxSelectFiled}>
                    <TextFieldDefault
                        isNoLabel={false}
                        title={t('ghi_chu')}
                        placeholder={t('ghi_chu')}
                        control={control}
                        name="note"
                        maxLength={250}
                        disabled={!isDisabled && id}
                    />
                </Box>
            </Grid>
        </Box>
    );
};
export default memo(AddInfo);
