import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input, TextField, Checkbox, Divider } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import greySearchIcon from '@assets/icon/greySearchIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import { icons } from '@assets/index';
import {dataSample} from './dataSample';
import {InputSearchComponent} from '@helpers';


function AddMemberChatHelper (props) {
    const classes = useStyles();
    const {content,visible,typeActions, icon, onClick, onCloseDialog } = props;
    return (
        <>  
            <DialogComponent
                openDialog={visible&&typeActions==='add-member'}
                dialogTitle={content}
                onCloseDialog={onCloseDialog}
                actionOnlySave
                bottomRightTitle={content}
            > 
                <>
                    <Grid container className={classes.blockSearch}>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxMargin}>
                                <InputSearchComponent 
                                    widthCustom={'100%'}
                                    iconCustom={greySearchIcon}
                                    placeholder='Nhập nội dung tìm kiếm' />
                            </Box>
                        </Grid>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.listStaff}>
                                {
                                    dataSample.map((dataItem, index) => (
                                        <StaffForm 
                                            key={index}
                                            avatar={dataItem?.avatar}
                                            name={dataItem?.name}
                                            departmentName={dataItem?.departmentName}
                                            positionName={dataItem?.positionName}
                                        />
                                    ))
                                }
                            </Box>
                        </Grid>

                    </Grid>
                </>
            </DialogComponent>
        </>
    );
}

const StaffForm = (props) => {
    const classes = useStyles();
    const {avatar,name,departmentName,positionName} = props;
    return (
        <Box className={classes.staffInfo}>
            <Box display='flex'>
                <img className={classes.imgAvatar} src={avatar} />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                    <Box className={classes.txtDepartmentName}>
                        {departmentName } - {positionName}
                    </Box>
                </div>
            </Box>
            <Checkbox
                edge="end"
                icon={<img className={classes.checkCircleIcon} src={icons?.checkIcon}/>}
                checkedIcon={
                    <img className={classes.checkCircleIcon} 
                        src={icons?.checkedIcon}/>
                }
                // checked={checkListItem.findIndex((item => item?.key == value?.key)) !== -1}
                tabIndex={1}
                disableRipple
                inputProps={{ 'aria-labelledby': name }}
            />
        </Box>
    );
};
export default compose(
    memo,
)(AddMemberChatHelper);