import React, { memo } from 'react';
import { Box, Grid } from '@material-ui/core';
import * as _ from 'lodash';
import useStyles from './styles';
import { TextFieldDefault } from '@helpers/';
import { useTranslation } from 'react-i18next';
const AddInfo = (props) => {
    const classes = useStyles();
    const { control, disabled, setChangeDataCustom, data } = props;
    const { t } = useTranslation();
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
                        disabled={disabled}
                        handleOnChange={(name, value) => {
                            setChangeDataCustom(name, value);
                        }}
                        textDefault={data?.partner_name}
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
                        disabled={disabled}
                        handleOnChange={(name, value) => {
                            setChangeDataCustom(name, value);
                        }}
                        textDefault={data?.contract_department_sign}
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
                        disabled={disabled}
                        handleOnChange={(name, value) => {
                            setChangeDataCustom(name, value);
                        }}
                        textDefault={data?.note}
                    />
                </Box>
            </Grid>
        </Box>
    );
};
export default memo(AddInfo);
// Additional information
