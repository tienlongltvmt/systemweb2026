import React, {useEffect} from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input, FormControlLabel, Checkbox, Typography } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import iconClose from '@assets/icon/iconClose.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import circleCheckIcon from '@assets/icon/circleCheckIcon.svg';
import circleNoCheck from '@assets/icon/circleNoCheck.svg';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { connect, useDispatch, useSelector, shallowEqual} from 'react-redux';
import * as _ from 'lodash';
import * as workActions from '@actions/work';
import {icons} from '@assets';

import {
    UploadFileHelper,TextFieldDefault, LoadingHelper
} from '@helpers/index';
function UpdateWorkHelper (props) {
    const classes = useStyles();
    const {content, icon, onClick,openDialog, handleChangeFileUpdateWork,
        onCloseDialog, deliverabelItem, onClickUpdateWork } = props;
    
    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue
    } = useForm({
        defaultValue: deliverabelItem,
        resolver: yupResolver(validate)
    });

    const [completed, setComplete] = React.useState(false);
    const workStatus = useSelector(state => state.work.status);
    const dispatch = useDispatch();

    const handleCheckComplete = () => {
        setValue( 'completed',!completed);
        setComplete(!completed);
    };
    const {isLoading} = workStatus;

    useEffect(() => {
        const {isUpdateWorkResult} = workStatus;
        if(isUpdateWorkResult) {
            reset({result: '', completed: false});
            onCloseDialog();
        }
    }, [workStatus]);
    useEffect(() => {
        setComplete(deliverabelItem?.completed);
        setValue( 'completed',deliverabelItem?.completed);
        setValue( 'result',deliverabelItem?.result);
    }, [deliverabelItem]);
    return (
        <>  
             <LoadingHelper 
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Cập nhật công việc"
                onCloseDialog={onCloseDialog}
                onClickSave={onClickUpdateWork}
                handleSubmit={handleSubmit}
                actionBottom
                bottomLeftTitle='Hủy bỏ'
                bottomRightTitle='Cập nhật công việc'
                onClickLeft={onCloseDialog}
            >
                <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <Box className={classes.boxField}>
                                <Box className={classes.titleField}>
                                    <Box className={classes.title}>
                                        {deliverabelItem?.name}
                                    </Box>
                                    {deliverabelItem?.require_complete &&  <Box className={classes.require}> &nbsp;*</Box>}
                                </Box>
                                <Box className={classes.fieldValue}>
                                    <FormControlLabel
                                        className={classes.checkedCustom}
                                        onClick={() => handleCheckComplete()}
                                        checked={completed}
                                        control={
                                            <Checkbox 
                                                name='completed'
                                                control={control}
                                                icon={<img src={circleNoCheck} alt='' />} 
                                                checkedIcon={<img src={circleCheckIcon} alt='' />} 
                                            />}
                                    />
                                </Box>
                            </Box>
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12}>
                        <Box className={classes.boxMargin}>
                            <TextFieldDefault 
                                isNoLabel
                                title='Nội dung kết quả'
                                placeholder='Nội dung kết quả'
                                control={control}
                                multiline
                                rows={4}
                                name='result'
                                error={_.get(errors, 'result', '')}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12}>
                        <Box style={{ marginTop: 10 }}>
                            <Grid item container>
                                <Grid md={12} xs={12}>
                                    <Box className={classes.boxMargin}>
                                        <UploadFileHelper  
                                            gridCustomMD={12}
                                            handleChangeFile={handleChangeFileUpdateWork}
                                            listFileDefault={deliverabelItem?.list_attachment_url || []}
                                        />
                                        {/* <Box className={classes?.boxWrap}>
                                            {
                                                deliverabelItem?.list_attachment_url && deliverabelItem?.list_attachment_url.map(file=>(
                                                    <Box className={classes?.boxFileAttach}>
                                                        <img className={classes?.iconAttach} src={icons?.fileIcon} alt='' />
                                                        <Typography className={classes?.txtFileName}>
                                                            {file?.file_name}
                                                        </Typography>
                                                    </Box>
                                                ))
                                            }
                                        </Box> */}
                                    </Box>
                                </Grid>
                            </Grid>

                        </Box>
                    </Grid>
                </Grid>
            </DialogComponent>
        </>
    );
}
export default compose(
    memo,
)(UpdateWorkHelper);