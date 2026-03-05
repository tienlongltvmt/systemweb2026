import React, { memo, useEffect, useCallback, useMemo } from 'react';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import useStyles from './styles';
import * as _ from 'lodash';
import { useSelector } from 'react-redux';
import { useParams, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';

const Content = React.memo((props) => {
    const classes = useStyles();
    const {
        control,
        errors,
        handleOnChangeText,
        getValues,
        isDisabled,
        clearErrors,
        setValue,
        handleChangeFilterProfile,
        typePage,
    } = props;
    const dataContentProfile = useSelector((state) => state.work.dataContent);
    const dataDetail = useSelector((state) => state.scheduleRequest.detailSchedule);
    const processWorkResponse = useSelector((state) => state?.work?.dataWorkDetailNewV2);
    const processWork = useMemo(() => processWorkResponse?.DATA?.DATA, [processWorkResponse]);
    const { t } = useTranslation();
    const { id } = useParams();
    const location = useLocation();
    const isRecurrentPage = useMemo(() => location.pathname.includes('/request/recurrent/') && id, [location.pathname, id]);
    
    useEffect(() => {
        if (typePage === 'schedule' && dataDetail?.expect_work_result) {
            setValue('expect_work_result', dataDetail.expect_work_result, { shouldValidate: false });
        }
    }, [dataDetail, typePage]);
    const handleOnChange = useCallback((e, val) => {
        setValue('name_request', val);
        handleChangeFilterProfile('name_request', val);
    }, [setValue, handleChangeFilterProfile]);

    return (
        <>
            <Box className={classes.boxSecond}>
                <Grid item container className={classes.listInfomation}>
                    {!id && (
                        <>
                            <Grid md={12} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <TextFieldDefault
                                        isNoLabel={false}
                                        title={t('tieu_de')}
                                        placeholder={t('nhap_tieu_de')}
                                        control={control}
                                        name='name_request'
                                        error={_.get(errors, 'name_request', '')}
                                        require
                                        requireSignal
                                        disabled={isRecurrentPage ? true : (!isDisabled && id)}
                                        isCountLength={isRecurrentPage ? false : true}
                                        textDefault={getValues().name_request}
                                        maxLength={150}
                                        handleOnChange={handleOnChange}
                                        textFieldStyle={{
                                            minHeight: 40,
                                        }}
                                    />
                                </Box>
                            </Grid>
                        </>
                    )}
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
                                disabled={isRecurrentPage ? true : (!isDisabled && id)}
                                isCountLength={isRecurrentPage ? false : true}
                                // disabled={true}
                                // isCountLength={false}
                                textDefault={getValues().expect_work_result}
                                maxLength={100}
                                handleOnChange={(e, val) => {
                                    setValue('expect_work_result', val);
                                    handleChangeFilterProfile('expect_work_result', val);
                                    clearErrors('expect_work_result');
                                }}
                                textFieldStyle={{
                                    minHeight: 40,
                                    background: isRecurrentPage ? 'transparent' : ''
                                }}
                            />
                        </Box>
                    </Grid>

                    <Grid md={12} xs={12}>
                        <Box className={`boxMargin new-cms ${classes.boxMargin}`}>
                            <TinyMCEFieldCustom
                                // isNoLabel={false}
                                handleOnChange={handleOnChangeText}
                                // require
                                title='Nội dung'
                                require
                                isNoLabel={isRecurrentPage ? false : !!id}
                                idError='request_text'
                                placeholder={t('them_mo_ta')}
                                control={control}
                                multiline
                                rows={3}
                                name='request_text_validate'
                                error={_.get(errors, 'request_text_validate', '')}
                                defaultValue={
                                    typePage === 'schedule'
                                        ? dataDetail?.description || ''
                                        : (id ? (processWork?.request_text || getValues('request_text') || '') : (getValues('request_text') || ''))
                                }
                                disabled={!!id}
                                maxLength={35000}
                                minHeight={300}
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </>
    );
});

export default Content;
