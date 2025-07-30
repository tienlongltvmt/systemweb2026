import React,{useState} from 'react';
import { colors } from '@constants/colors';
import { Box, ListItemIcon,ListItem,
    Grid, Input, FormHelperText, Checkbox, Divider } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import greySearchIcon from '@assets/icon/greySearchIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import { icons,images } from '@assets/index';
import {InputSearchComponent} from '@helpers';
import {useSelector} from 'react-redux';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import { set, useForm } from 'react-hook-form';
import * as _ from 'lodash';

function CreateGroupChatHelper (props) {
    const classes = useStyles();
    const {content, icon,visible, onClick, onCloseDialog,
        onClickSearchStaff,createGroupChat
    } = props;
    const listStaffSearch = useSelector(state=>state?.search?.dataStaffSearch);
    const [dataAdd,setDataAdd] = useState({
        name:'',
        list_user:[]
    });
    const {values, formState: { errors }, handleSubmit, control,watch,clearErrors,
        formState: { isValid, touched },
        register,reset, methods, getValues, setValue
    } = useForm({
        resolver: yupResolver(validate)
    });
    const handleChooseVisible = (user) => () => {
        const currentIndex = dataAdd?.list_user.findIndex((item=>item?.id == user?.id));
        let newChecked = [...dataAdd?.list_user];
        if (currentIndex === -1) {
            newChecked.push(user);
        } else {
            newChecked.splice(currentIndex, 1);
        }
        setValue('list_user', newChecked);
        setDataAdd({
            ...newChecked,
            list_user:newChecked
        });
    };
    const onChangeDataAdd =(data) => {
        const value = data?.target?.value;
        setValue('name', value);
        return setDataAdd({
            ...dataAdd,
            name:value
        });
    };

    const handleClickSave = (data)=>{
        const listUid =[];
        if(data?.list_user && Array.isArray(data?.list_user) &&
        data?.list_user.length>0){
            data?.list_user.map(item=>{
                listUid.push(item?.id);
            });
        }
        createGroupChat({
            name:data?.name,
            list_user:listUid
        });
        setValue('name', '');
        setValue('list_user', []);
        onCloseDialog();
    };
    
    const isError = _.get(errors, 'name', '');
    return (
        <>  
            <DialogComponent
                openDialog={visible}
                dialogTitle={content}
                onCloseDialog={onCloseDialog}
                actionOnlySave
                bottomRightTitle={content}
                onClickAdd={handleClickSave}
                onClickSave = {handleClickSave}
                handleSubmit={handleSubmit}
                componentChild={
                    <>
                        <Grid container className={classes.componentChild}>
                            <Grid item md={12} xs={12}>
                                <Box className={classes.boxMargin}>
                                    <fieldset className={classes.inputField}>
                                        <legend className={classes.titleLegend}>Tên nhóm chat</legend>
                                        <Input 
                                            disableUnderline={true}
                                            placeholder="Nhập vào tên nhóm trao đổi"
                                            className={classes.contentInput}
                                            onChange={onChangeDataAdd}
                                            control={control}
                                        />
                                    </fieldset>
                                    <FormHelperText className={classes.textErrorForm}>
                                        {isError?.message}
                                    </FormHelperText>
                                </Box>
                            </Grid>
                        </Grid>
                        <Divider/>
                    </>
                }
            > 
                <>
                    <Grid container className={classes.blockSearch}>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.boxMargin}>
                                <InputSearchComponent 
                                    widthCustom={'100%'}
                                    iconCustom={greySearchIcon}
                                    placeholder='Tìm kiếm theo nhân viên'
                                    handleSearch={onClickSearchStaff}
                                />
                            </Box>
                        </Grid>
                        <Grid item md={12} xs={12}>
                            <Box className={classes.listStaff}>
                                {listStaffSearch && Array.isArray(listStaffSearch) &&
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
    const {uid,avatar,name,departmentName,onCheck} = props;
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
export default CreateGroupChatHelper;