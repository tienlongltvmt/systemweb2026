import React, { useEffect } from 'react';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { Box, Grid } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import useStyles from './styles';
import * as _ from 'lodash';
import { useParams } from 'react-router';

const RequestContentComponent = (props) => {
    const classes = useStyles();
    const { 
        control, 
        errors, 
        handleOnChangeText, 
        disabled = false, 
        data, 
        isShowTitle = true,
        requestText,
        setValue
    } = props;
    const { id } = useParams();
    const handleOnChange = () => {}

    // Set giá trị form khi data được load từ API
    useEffect(() => {
        if (data && setValue) {
            if (data.expect_work_result !== undefined) {
                setValue('expect_work_result', data.expect_work_result);
            }
            if (data.name_request !== undefined) {
                setValue('name_request', data.name_request);
            }
        }
    }, [data, setValue]);
    return (
        <>
            <Box className={classes.boxRequestConent}>
                <Box>
                    <TextFieldDefault
                        name='expect_work_result'
                        placeholder='Nhập kết quả cần đạt được'
                        title='Kết quả cần đạt được'
                        control={control}
                        maxLength={100}
                        // textDefault={data?.expect_work_result}
                        defaultValue={data?.expect_work_result}
                        disabled={disabled}
                        require={disabled ? false : true}
                        error={_.get(errors, 'expect_work_result', '')}
                        labelMarginBottom={12}
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                            background: 'transparent'
                        }}
                    />
                </Box>

                <Grid item container className={classes.content}>
                    {isShowTitle && (
                        <Grid md={12} xs={12}>
                            <Box className={classes.boxMargin}>
                                <TextFieldDefault
                                    isNoLabel={false}
                                    title="Tiêu đề"
                                    placeholder="Tiêu đề"
                                    control={control}
                                    name="name_request"
                                    error={_.get(errors, 'name_request', '')}
                                    require
                                    requireSignal
                                    disabled={disabled}
                                    isCountLength={true}
                                    textDefault={data?.name_request}
                                    maxLength={100}
                                    handleOnChange={handleOnChange}
                                    defaultValue={data?.name_request}
                                />
                            </Box>
                        </Grid>
                    )}
                    <Grid md={12} xs={12}>
                        <Box className={`boxMargin ${classes.boxMargin}`}>
                            <TinyMCEFieldCustom
                                handleOnChange={handleOnChangeText}
                                // require
                                title="Nội dung"
                                // isNoLabel={id ? true : false}
                                idError="request_text"
                                placeholder="Mô tả công việc"
                                control={control}
                                multiline
                                rows={3}
                                name="request_text"
                                error={_.get(errors, 'request_text', '')}
                                defaultValue={requestText?.text || ''}
                                disabled={disabled}
                                maxLength={35000}
                            />
                        </Box>
                    </Grid>
                </Grid>
            </Box>
        </>
    );
};

export default RequestContentComponent;
