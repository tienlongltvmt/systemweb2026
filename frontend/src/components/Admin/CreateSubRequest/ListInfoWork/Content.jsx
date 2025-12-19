import React, { memo } from 'react';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import useStyles from './styles';
import * as _ from 'lodash';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';

const Content = (props) => {
    const classes = useStyles();
    const { control, errors, handleOnChangeText, getValues, isDisabled } = props;
    const dataContentProfile = useSelector((state) => state.work.dataContent);
    const { t } = useTranslation();
    const { id } = useParams();

    const handleOnChange = () => {};
    return (
        <>
            <Box className={classes.boxSecond}>
                <Grid item container className={classes.listInfomation}>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault
                                isNoLabel={false}
                                title={t('tieu_de')}
                                placeholder={t('nhap_tieu_de')}
                                control={control}
                                name="name_request"
                                error={_.get(errors, 'name_request', '')}
                                require
                                requireSignal
                                isCountLength={true}
                                maxLength={150}
                                handleOnChange={handleOnChange}
                                disabled={!isDisabled && id}
                                textDefault={getValues()?.name_request}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault
                                isNoLabel={false}
                                title='Kết quả cần đạt được'
                                placeholder='Nhập kết quả cần đạt được'
                                control={control}
                                name='expect_work_result'
                                error={_.get(errors, 'expect_work_result', '')}
                                require
                                requireSignal
                                disabled={!isDisabled && id}
                                isCountLength={true}
                                textDefault={getValues()?.expect_work_result}
                                maxLength={100}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <TinyMCEFieldCustom
                                handleOnChange={handleOnChangeText}
                                require
                                requireSignal
                                title={t('mo_ta_cong_viec')}
                                placeholder={t('them_mo_ta')}
                                control={control}
                                multiline
                                rows={3}
                                defaultValue={getValues('request_text')}
                                name="request_text"
                                error={_.get(errors, 'request_text', '')}
                                disabled={!isDisabled && id}
                                maxLength={35000}
                                minHeight={300}
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </>
    );
};

export default Content;
