import React, {useEffect} from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DialogComponent from '@helpers/DialogComponent';
import TextFieldDefault from '@helpers/CommonDialog/TextFieldDefault';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';

function ExpertiseDialog (props) {
    const classes = useStyles();
    const {content, icon, onClick, onCloseDialog, openDialog, handleRefuseDoneWork} = props;

    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue
    } = useForm({
        resolver: yupResolver(validate)
    });

    const handleClickSave = (data)=>{
        handleRefuseDoneWork({
            comment:data?.comment
        });
        setValue('comment', '');
        onCloseDialog();
    };

    return (
        <>  
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Từ chối hoàn thành"
                onCloseDialog={onCloseDialog}
                onClickSave={handleClickSave}
                actionBottom
                bottomLeftTitle='Hủy bỏ'
                bottomRightTitle='Từ chối'
                onClickLeft={onCloseDialog}
                handleSubmit={handleSubmit}
            >
                <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault 
                                title='Lý do từ chối'
                                placeholder='Nhập vào lý do từ chối'
                                control={control}
                                multiline
                                rows={4}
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
)(ExpertiseDialog);