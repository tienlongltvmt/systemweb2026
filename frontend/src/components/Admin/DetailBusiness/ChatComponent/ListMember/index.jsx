import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid,
    Input, TextField, Checkbox, Divider } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import greySearchIcon from '@assets/icon/greySearchIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import { icons,images } from '@assets/index';
import {InputSearchComponent} from '@helpers';
import {useSelector} from 'react-redux';

function ListMemberChatHelper (props) {
    const classes = useStyles();
    const {content,typeActions,visible, icon, onClick, onCloseDialog } = props;
    const dataListChatMember = useSelector(state=>state?.chat?.dataListChatMember);;
    return (
        <>  
            <DialogComponent
                openDialog={visible&& typeActions==='member'}
                dialogTitle="Thành viên"
                onCloseDialog={onCloseDialog}
                actionExit
            > 
                <Grid container className={classes.root}>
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
                                dataListChatMember.map((member, index) => (
                                    <StaffForm 
                                        key={member?.user_id}
                                        avatar={member?.avatar_url}
                                        name={member?.user_name}
                                        departmentName={member?.department_name}
                                    />
                                ))
                            }
                        </Box>
                    </Grid>
                </Grid>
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
                <img className={classes.imgAvatar} 
                    src={avatar ? `data:image/jpeg;base64,${avatar}` : images?.avatarDefault} />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                    <Box className={classes.txtDepartmentName}>
                        {departmentName } - {positionName}
                    </Box>
                </div>
            </Box>
        </Box>
    );
};
export default compose(
    memo,
)(ListMemberChatHelper);