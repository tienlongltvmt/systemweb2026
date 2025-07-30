import React, {useEffect} from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input, TextField } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { InsertEmoticon } from '@material-ui/icons';
import { get, useForm } from 'react-hook-form';
import {TextFieldDefault, DatePickerHelper,LoadingHelper} from '@helpers/index';
import { yupResolver } from '@hookform/resolvers/yup';
import { connect, useDispatch, useSelector, shallowEqual} from 'react-redux';
import * as workActions from '@actions/work';
import * as _ from 'lodash';
import * as moment from 'moment';
import {convertDateTimeByTimezone} from '@commons/utils';

function ApproveSLAHelper (props) {
    const classes = useStyles();
    const {openDialog, content, icon, onClick, onCloseDialog, submitChangeSLA, InfoSLA } = props;
    
    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue, setError, clearErrors
    } = useForm();

    const statusSLA = useSelector(state => state.SLA.status);
    const dispatch = useDispatch();

    const {isApproveSLA, isLoading } = statusSLA;
    useEffect(() => {
        if(isApproveSLA) {
            onCloseDialog();
            dispatch(workActions.resetWork());
        }
    }, [statusSLA]);

    const handleInputReason = (name, input) => {
        setValue('reason_reject',input)
        if (input.length > 50 || _.isEmpty(input)) {
            setError('reason_reject', {
                type: 'manual',
                message: 'Nhập lý do từ chối tối đa 50 kí tự',
            });
        } else {
            clearErrors() 
        }
    }

    const onClickSubmit = (data) => {
        if (data === 'refuse') {
            if ((_.isEmpty(getValues('reason_reject')) || getValues('reason_reject').length > 50)) {
                setError('reason_reject', {
                    type: 'manual',
                    message: 'Nhập lý do từ chối tối đa 50 kí tự',
                });
            } else {
                submitChangeSLA(data, getValues('reason_reject'));
            }
        } else {
            clearErrors()
            submitChangeSLA(data);
        }
    };
    
    const convertTimeStamp = (time) => {
        const newTime = moment(time, 'YYYY-MM-DD HH:mm:ss').isValid() ? 
            moment(new Date(`${time}Z`)).format('DD/MM/YYYY HH:mm:ss')
            : '';
        return newTime;
    };
    
    useEffect(() => {
        if (!_.isEmpty(InfoSLA)) {
            setValue('old_deadline_date', convertTimeStamp(InfoSLA?.old_deadline_date));
            setValue('deadline_date', convertTimeStamp(InfoSLA?.deadline_date));
            setValue('reason', InfoSLA?.reason);
            setValue('reason_reject', '');
        } 
    }, [InfoSLA]);

    return (
        <>  
            <LoadingHelper 
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Phê duyệt SLA"
                onCloseDialog={onCloseDialog}
                onClickSave={() =>onClickSubmit('approve')}
                handleSubmit={handleSubmit}
                actionBottom
                bottomLeftTitle='Từ chối'
                bottomRightTitle='Chấp nhận'
                onClickLeft={() => onClickSubmit('refuse')}
            >
                <Grid item container className={classes.reAssignment}>
                    <Grid md={12} xs={12} item>
                        <DatePickerHelper
                            placeholder='Thời gian hoàn thành theo SLA'
                            title='Thời gian hoàn thành theo SLA'
                            control={control}
                            disabled
                            defaultValue={convertTimeStamp(InfoSLA?.old_deadline_date)}
                            name='old_deadline_date'
                            selectTimeStamp
                        />
                       
                    </Grid>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <DatePickerHelper
                                placeholder='Thời gian xin điều chỉnh mới'
                                title='Thời gian xin điều chỉnh mới'
                                control={control}
                                defaultValue={convertTimeStamp(InfoSLA?.deadline_date)}
                                name='deadline_date'
                                disabled
                                selectTimeStamp/>
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault 
                                title='Lý do thay đổi'
                                placeholder='Lý do thay đổi'
                                control={control}
                                disabled
                                multiline
                                rows={4}
                                name='reason'
                                defaultValue={InfoSLA?.reason}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault 
                                title='Lý do từ chối'
                                placeholder='Nhập lý do từ chối tối đa 50 kí tự'
                                control={control}
                                multiline
                                rows={4}
                                name='reason_reject'
                                handleOnChange={handleInputReason}
                                error={_.get(errors, 'reason_reject', '')}
                            />
                        </Box>
                    </Grid>
                    {/* <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault 
                                isNoLabel
                                title='Nội dung chấp nhận/ từ chối'
                                placeholder='Nội dung chấp nhận/ từ chối'
                                control={control}
                                require
                                multiline
                                rows={5}
                                name='name_request'
                            />
                        </Box>
                    </Grid> */}
                </Grid>
            </DialogComponent>
        </>
    );
}
export default compose(
    memo,
)(ApproveSLAHelper);