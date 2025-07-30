import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input, FormControlLabel, Checkbox } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import { useForm } from 'react-hook-form';
import {TextFieldDefault, LoadingHelper} from '@helpers/index';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { connect,useSelector, useDispatch } from 'react-redux';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import * as _ from 'lodash';

function RefuseHelper (props) {
    const classes = useStyles();
    const workStatus = useSelector(state => state.work.status);

    const {content, icon, onClick, onCloseDialog, openDialog, onClickSaveRefuse } = props;
    const dispatch = useDispatch();

    const {values, formState: { errors }, handleSubmit, control ,watch,
        formState: { isValid, touched },
        register,reset, methods, getValues, setValue
    } = useForm({
        resolver: yupResolver(validate)
    });
    const {isLoading} = workStatus;

    React.useEffect(() => {
        const {isWorkRefuse} = workStatus;
        if(isWorkRefuse) {
            reset({ comment: ''});
            onCloseDialog();
            // dispatch(workActions.resetWork());
        }
    }, [workStatus]);

    const handleOnChangeText =(fielName, content, contentLengt) => {
        setValue('comment', content)
    }
    return (
        <>  
            <LoadingHelper 
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Từ chối"
                onCloseDialog={onCloseDialog}
                handleSubmit={handleSubmit}
                onClickSave={onClickSaveRefuse}
                actionBottom
                bottomLeftTitle='Hủy bỏ'
                bottomRightTitle='Lưu'
                onClickLeft={onCloseDialog}
            >
                <Grid item container classNam0e={classes.reAssignment} spacing={1} style={{width: 460}}>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                        <TinyMCEFieldCustom
                            title ='Lý do từ chối'
                            placeholder='Nhập vào lý do từ chối'
                            control={control}
                            handleOnChange={handleOnChangeText}
                            multiline
                            rows={3}
                            name='comment'
                            error={_.get(errors, 'comment', '')}
                            require
                            requireSignal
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
)(RefuseHelper);