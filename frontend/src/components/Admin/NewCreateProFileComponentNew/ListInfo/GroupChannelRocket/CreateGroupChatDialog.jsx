import React,{useState,useEffect} from 'react';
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
import {validateEmail} from '@commons/utils';

function CreateGroupChatDialog (props) {
    const classes = useStyles();
    const {content, icon,visible, onClick, onCloseDialog,
        onClickSearchStaff,createGroupChat
    } = props;
    
    const [dataAdd,setDataAdd] = useState({
        name:'',
        list_user:[]
    });
    //selector
    const listStaffSearch = useSelector(state=>state?.search?.dataStaffSearch);
    const countTotalChannelRocket = useSelector(state=> state?.chat?.countTotalChannelRocket);
    const isCreatedChannel = useSelector(state=> state?.chat?.status?.isCreatedChannel);
    const isDuplicateNameChannel = useSelector(state=> state?.chat?.status?.isDuplicateNameChannel);
    const dataGroupChat =useSelector(state=>state?.chat?.dataListChatChannel);

    const {values, formState: { errors }, handleSubmit, control,watch,clearErrors,
        formState: { isValid, touched },setError,
        register,reset, methods, getValues, setValue
    } = useForm({
        resolver: yupResolver(validate)
    });

    useEffect(() => {
       if(Array.isArray(dataGroupChat) && dataGroupChat.length==5 && visible)
       setError('name',{
           type:'total',
           message:'Số lượng nhóm trao đổi đã đạt tối đa'
       })
    }, [visible])

    useEffect(() => {
        if(isCreatedChannel){
            setValue('name', '');
            setValue('list_user', []);
            setDataAdd({
                name:'',
                list_user:[] 
            })
            handleCloseDialog()
        }
    }, [isCreatedChannel])

    useEffect(() => {
        if(isDuplicateNameChannel){
            setError('name',{
                type:'total',
                message:'Tên nhóm trao đổi đã tồn tại'
            })  
        }
    }, [isDuplicateNameChannel])

    const handleCloseDialog=()=>{
        clearErrors()
        onCloseDialog()
    };

    const handleChooseVisible = (user) => {
        const currentIndex = dataAdd?.list_user.findIndex((item=>item?.email_azure == user?.email_azure));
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
        const listEmail =[];
        if(data?.list_user && Array.isArray(data?.list_user) &&
        data?.list_user.length>0){
            data?.list_user.map(item=>{
                if(validateEmail(item?.work_email)){
                    listEmail.push(item?.work_email);
                }
            });
        }
        // createGroupChat for new
        createGroupChat({
            name:data?.name,
            list_user:listEmail
        });
        
    };
    
    const isError = _.get(errors, 'name', '');
    return (
        <>  
            <DialogComponent
                openDialog={visible}
                dialogTitle={content}
                onCloseDialog={handleCloseDialog}
                actionOnlySave
                bottomRightTitle={content}
                onClickAdd={handleClickSave}
                onClickSave = {handleClickSave}
                handleSubmit={handleSubmit}
                isDisableSubmit={dataGroupChat.length==5}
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
                                            avatar={staff?.avatar_url}
                                            name={staff?.name}
                                            departmentName={staff?.department_name}
                                            login={staff?.email_azure}
                                            email={staff?.work_email}
                                            uid={staff?.id}
                                            isChecked={dataAdd?.list_user.findIndex(item=>item?.email_azure == staff?.email_azure)!==-1}
                                            onCheck ={handleChooseVisible}
                                        />
                                    ))
                                }
                                {/* <FormNoData
                                /> */}
                            </Box>
                        </Grid>
                    </Grid>
            </DialogComponent>
        </>
    );
}

const StaffForm = (props) => {
    const classes = useStyles();
    const {uid,avatar,name,departmentName,onCheck,login,email,isChecked} = props;
    return (
        <ListItem 
            dense button onClick={()=>onCheck({email_azure:login,work_email:email,name:name})}
            className={classes.staffInfo}>
            <Box display='flex'>
                <img className={classes.imgAvatar} src={avatar ? `data:image/jpeg;base64,${avatar}` 
                    : images?.avatarDefault} />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                    <Box className={classes.txtDepartmentName}>
                        {departmentName }{email ? ` - ${email}` : ''}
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
                    checked={isChecked}
                    tabIndex={1}
                    disableRipple
                    inputProps={{ 'aria-labelledby': name }}
                />
            </ListItemIcon>
        </ListItem>
    );
};
export default CreateGroupChatDialog;

const FormNoData=()=>{
    const classes  = useStyles();
    return(
        <div className={classes.divNoData}>
            <img style={{
                    width:70,height:60,
                }} src={images?.noData}/>
        </div>
    )
    };
