import React from 'react';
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
        data = {}, 
        isShowTitle = true,
        requestText
    } = props;
    const { id } = useParams();
    const handleOnChange = () => {}
    return (
        <>
            <Box className={classes.boxRequestConent}>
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
                        <Box className={classes.boxMargin}>
                            <TinyMCEFieldCustom
                                handleOnChange={handleOnChangeText}
                                require
                                title="Mô tả công việc"
                                isNoLabel={id ? true : false}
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
