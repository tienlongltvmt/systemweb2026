import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button,ListItemIcon, ListItem, 
    Grid, Input, TextField, Checkbox, Divider } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import greySearchIcon from '@assets/icon/greySearchIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import { icons,images } from '@assets/index';
import {InputSearchComponent} from '@helpers';
import {useSelector} from 'react-redux';
import { useForm } from 'react-hook-form';


function AddMemberChatHelper (props) {
    const classes = useStyles();
    const {content,visible,typeActions,inviteMember,
        icon, onClick,onClickSearchStaff,channelSelected,
        onCloseDialog } = props;
    const [listMember,setListMember] = React.useState([]);
    const [listMemberSearch,setListMemberSearch] = React.useState([]);
    const listStaffSearch = useSelector(state=>state?.search?.dataStaffSearch);
    const dataListChatMember = useSelector(state=>state?.chat?.dataListChatMember);
    
    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue
    } = useForm();

    React.useEffect(() => {
        handleListMember();
    }, []);

    async function onClickInviteMember (){
        const listUid =[];
        listMember.map(item=>{
            listUid.push(item?.id);
        });
        await inviteMember({
            channel_ids:[channelSelected?.channel_id],
            member_ids:listUid
        });
        onCloseDialog();
    };

    const handleListMember =()=>{
        const tmpListMember = [];
        Array.isArray(listStaffSearch) && listStaffSearch.length>0 
        &&listStaffSearch.map(item=>{
            const findMemberOld = dataListChatMember.findIndex(itemOld=>itemOld?.user_id==item?.id);
            if(findMemberOld!==-1){
                tmpListMember.push(item);
            }
        });
        return setListMemberSearch(tmpListMember);
    };

    async function handleCloseDialog (){
        await onClickSearchStaff('key_word','');
        onCloseDialog();
    };
    const handleChooseVisible = (user) => () => {
        const currentIndex = listMember.findIndex((item=>item?.id == user?.id));
        let newChecked = [...listMember];
        if (currentIndex === -1) {
            newChecked.push(user);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        setListMember(newChecked);
    };

    return (
        <>  
            <DialogComponent
                openDialog={visible&&typeActions==='add-member'}
                dialogTitle={content}
                onCloseDialog={handleCloseDialog}
                actionOnlySave
                bottomRightTitle={content}
                onClickSave={onClickInviteMember}
                handleSubmit={handleSubmit}
                // onClickAdd={onClickInviteMember}
            > 
                <>
                    <Grid container className={classes.blockSearch}>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxMargin}>
                                <InputSearchComponent 
                                    widthCustom={'100%'}
                                    iconCustom={greySearchIcon}
                                    placeholder='Nhập nội dung tìm kiếm'
                                    handleSearch={onClickSearchStaff}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.listStaff}>
                                {
                                    listStaffSearch&& Array.isArray(listStaffSearch) &&
                                    listStaffSearch.length>0 &&
                                    listStaffSearch.map((staff, index) => (
                                        <StaffForm 
                                            key={staff?.id}
                                            avatar={staff?.avatar_url}
                                            name={staff?.name}
                                            departmentName={staff?.department_name}
                                            uid={staff?.id}
                                            onCheck ={handleChooseVisible}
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
    const {avatar,name,departmentName,uid,
        onCheck} = props;
    return (
        <ListItem 
            dense button onClick={onCheck({id:uid,name})}
            className={classes.staffInfo}>
            <Box display='flex'>
                <img className={classes.imgAvatar} src={avatar ? `data:image/jpeg;base64,${avatar}` 
                    : images?.avatarDefault} />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                    <Box className={classes.txtDepartmentName}>
                        {departmentName }
                    </Box>
                </div>
            </Box>
            <ListItemIcon>
                <Checkbox
                    edge="end"
                    icon={<img className={classes.checkCircleIcon} src={icons?.checkIcon}/>}
                    checkedIcon={
                        <img className={classes.checkCircleIcon} 
                            src={icons?.checkedIcon}/>
                    }
                    tabIndex={1}
                    disableRipple
                    inputProps={{ 'aria-labelledby': name }}
                />
            </ListItemIcon>
        </ListItem>
    );
};
export default compose(
    memo,
)(AddMemberChatHelper);