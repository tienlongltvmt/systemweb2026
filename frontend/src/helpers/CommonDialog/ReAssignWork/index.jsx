import React, {useEffect} from 'react';
import { Box, Button, Grid, Input,Typography } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DialogComponent from '@helpers/DialogComponent';

import { useForm } from 'react-hook-form';
import { connect,useSelector, useDispatch } from 'react-redux';
import * as _ from 'lodash';
import { LoadingHelper } from '@helpers/index';

function ReAssignmentHelper (props) {
    const {onCloseDialog, openDialog, onClickSaveReAssignment, } = props;
    const workStatus = useSelector(state => state.work.status);
    const classes = useStyles();

    useEffect(() => {
        const {isWorkReassign} = workStatus;
        if(isWorkReassign) {
            reset({user_id: null, comment: ''});
            onCloseDialog();
            // dispatch(workActions.resetWork());
        }
    }, [workStatus]);
    const {isLoading} = workStatus;

    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue
    } = useForm({
    });
    return (
        <>  
            <LoadingHelper 
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Nhận việc"
                onCloseDialog={onCloseDialog}
                onClickSave={onClickSaveReAssignment}
                actionBottom
                bottomLeftTitle='Hủy'
                bottomRightTitle='Xác nhận'
                onClickLeft={onCloseDialog}
                handleSubmit={handleSubmit}
            >

                 <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={12} xs={12} item>
                      <Typography className={classes.content}>Bạn đang thực hiện nhận việc. Vui lòng xác nhận!</Typography>
                    </Grid>
                </Grid>   
            </DialogComponent>
        </>
    );
}
export default compose(
    memo,
)(ReAssignmentHelper);