import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input, TextField } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import { useForm } from 'react-hook-form';
import {TextFieldDefault, DatePickerHelper, LoadingHelper} from '@helpers/index';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { connect,useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as workActions from '@actions/work';
import * as slaActions from '@actions/SLA';
import * as moment from 'moment';
import {convertDateTimeByTimezone} from '@commons/utils';
import { formatDateTimeToUTC, formatDateTimeToUTCCustom, convertDateStringLocalToISOUTC } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import * as _ from 'lodash';

function ChangeTimeWorkCompleteHelper (props) {
    const classes = useStyles();
    const {openDialog, onCloseDialog, dataWork, request_id, titleDialog, type, isDisable } = props;

    const SLAStatus = useSelector(state => state.SLA.status);
    const dispatch = useDispatch();
    const userInfoAruze = getUserInfoAruze();
    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue, setError, clearErrors
    } = useForm({
        resolver: yupResolver(validate)
    });
    
    const onClickSubmit = async (data) => {
        // Validate deadline trước khi submit
        // if (data.deadline_date) {
        //     try {
        //         const deadlineUtc = convertDateStringLocalToISOUTC(data.deadline_date);
        //         const payload = {
        //             data: {
        //                 login: userInfoAruze?.login,
        //                 params: { deadline_date: deadlineUtc },
        //             },
        //             key: 'request.request',
        //             method: 'validate_deadline_date_holiday',
        //         };
        //         const res = await commonApi(payload);
        //         const result = res?.data?.result;
                
        //         // Kiểm tra lỗi validation
        //         if (result?.DATA?.error === true) {
        //             const errorMessage = result?.DATA?.message_error || 'Thời gian không hợp lệ';
        //             setError('deadline_date', {
        //                 type: 'validate',
        //                 message: errorMessage
        //             });
        //             return; // Chặn submit
        //         }
                
        //         // Kiểm tra lỗi chung từ API
        //         if (result?.RESULT === 'ERROR') {
        //             const errorMessage = result?.MESSAGE || 'Thời gian không hợp lệ';
        //             setError('deadline_date', {
        //                 type: 'validate',
        //                 message: errorMessage
        //             });
        //             return; // Chặn submit
        //         }
                
        //         // Validation thành công, clear error nếu có
        //         clearErrors('deadline_date');
        //     } catch (error) {
        //         console.error('Error validating deadline:', error);
        //         const errorMessage = 'Lỗi khi kiểm tra thời gian';
        //         setError('deadline_date', {
        //             type: 'validate',
        //             message: errorMessage
        //         });
        //         return; // Chặn submit
        //     }
        // }
        
        // Sau khi validate thành công, tiếp tục logic submit hiện tại
        if(type === 'propose' && request_id){ //đề xuất
            dispatch(slaActions.createSLA({
                login: userInfoAruze?.login,
                deadline_date: moment(data.deadline_date,'DD-MM-YYYY HH:mm:ss').utc().format('YYYY-MM-DD HH:mm:ss'),
                reason: data.reason,
                request_id: +request_id
            })); 
            onCloseDialog();
        } else if(type === 'update' && request_id){
            dispatch(slaActions.changeDeadlineRequest({
                login: userInfoAruze?.login,
                deadline_date: formatDateTimeToUTCCustom(data.deadline_date),
                reason: data.reason,
                request_id: +request_id,
                user_id: userInfoAruze?.uid
            }));
            onCloseDialog();
        }
    };
    
    const convertTimeStamp = (time) => {
        const newTime = moment(time, 'YYYY-MM-DD HH:mm:ss').isValid() ? 
        moment(new Date(`${time}Z`)).format('YYYY-MM-DD HH:mm:ss')
        : '';
        return newTime;
    };

    const {isCreatSLA, isLoading, isChangeDeadline} = SLAStatus;
    React.useEffect(() => {
        if(isCreatSLA || isChangeDeadline) {
            reset({deadline_date: '', reason: ''});
            onCloseDialog(true);
        }
    }, [SLAStatus]);
    return (
        <>  
            <LoadingHelper 
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle={titleDialog}
                onCloseDialog={onCloseDialog}
                actionBottom
                bottomLeftTitle='Hủy bỏ'
                bottomRightTitle={type === 'propose' ? 'Đề xuất' : 'Cập nhật'}
                onClickLeft={onCloseDialog}
                onClickSave={onClickSubmit}
                handleSubmit={handleSubmit}
                isDisableSubmit={isDisable ? true : false}
            >
                <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <DatePickerHelper
                                placeholder='Thời gian hoàn thành theo SLA'
                                title='Thời gian hoàn thành theo SLA'
                                control={control}
                                disabled
                                defaultValue={convertDateTimeByTimezone(dataWork?.deadline_date,false)}
                                name='old_deadline_date'
                                selectTimeStamp
                                hideOnScroll={false}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <DatePickerHelper
                                title={
                                    type === 'propose' ? 
                                    'Thời gian xin điều chỉnh mới' : 
                                    'Thời gian điều chỉnh mới'
                                    }
                                placeholder={ type === 'propose' ? 
                                'Thời gian xin điều chỉnh mới' : 
                                'Thời gian điều chỉnh mới'}
                                control={control}
                                require
                                requireSignal
                                name='deadline_date'
                                selectTimeStamp
                                error={_.get(errors, 'deadline_date', '')}
                                minDate={new Date()}
                                hideOnScroll={false}
                                disabled={isDisable ? isDisable : false}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault 
                                title={type === 'propose' ?
                                 'Lý do xin đề xuất thay đổi': 
                                'Lý do đề xuất thay đổi'}
                                placeholder='Lý do chi tiết'
                                control={control}
                                require
                                requireSignal
                                multiline
                                rows={4}
                                name='reason'
                                error={_.get(errors, 'reason', '')}
                            />
                        </Box>
                    </Grid>
                </Grid>
            </DialogComponent>
        </>
    );
}
export default compose(
    memo,
)(ChangeTimeWorkCompleteHelper);