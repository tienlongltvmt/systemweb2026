import React, {useEffect, useState} from 'react';
import { Box, Button, Grid, Typography,TextField, Divider } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DialogComponent from '@helpers/DialogComponent';
import { RatingStartHelper, LoadingHelper } from '@helpers/index';
import { useForm } from 'react-hook-form';
import {TextFieldDefault} from '@helpers/index';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import * as _ from 'lodash';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import { comentDefault } from './dataSample';
import { connect, useDispatch, useSelector, shallowEqual} from 'react-redux';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import { useLocation } from 'react-router';
import * as commonActions from '@actions/common';
import { toastSuccess, getUserLoginForUrl } from '@commons/utils';
import { images } from '@assets/index';
import { colors } from '@constants/colors';
import FormHelperText from '@material-ui/core/FormHelperText';
import ClearIcon from '@mui/icons-material/Clear';
import { IconButton } from '@mui/material';

const ITEM_HEIGHT = 48;
const ITEM_PADDING_TOP = 8;
const MenuProps = {
  PaperProps: {
    style: {
      maxHeight: ITEM_HEIGHT * 4.5 + ITEM_PADDING_TOP,
      width: 250,
    },
  },
};

function WorkRateHelper (props) {
    const classes = useStyles();
    const {content, icon, onClick, onClickLeft,filterWork,
        onCloseDialog, openDialog, request_id,convertDepartmentList,department,setDepartment ,typeDialog,data} = props;
    // const dataDetailRate?.DATA = useSelector((state=>state.work.detailEvalution))
    const dataDetailRate = useSelector((state=>state.common.dataDetail));
    const isRatingWithQuality = dataDetailRate?.VIEWS?.fields?.find( view => view.key ==='quality_block')?.invisible;

    const dispatch = useDispatch();
    const userInfoAruze = getUserInfoAruze();
    const statusCommon = useSelector(state=>state?.common.status);

    const processWork = useSelector(state=>state?.work?.processWork);
    const [progess, setProgress] = React.useState(0);
    const [type,setType] = React.useState('');
    const [star, setStart] = React.useState({
        quality_of_work: 0,
        personal_attitude:0,
        progress_rate: 0
    });
    const [textComment, setTextComment] = useState('');
    const [textCommentAttribute, setTextAttribute] = useState('');
    const location = useLocation();
    // SLA cam kết = "deadline_date" - "date_created"
    // Thời gian đóng công việc = "actual_completion_date" - "date_create"
    const handleSetProgessRating = () => {
        // case 1 đánh giá pb
        if(typeDialog === 'department_reviews'){
            if(convertDepartmentList && Array.isArray(convertDepartmentList) && convertDepartmentList?.length > 0 ){
                const findDepartment = convertDepartmentList.find(i=>department.includes(i.label));
                if(findDepartment) {
                    const { data = {} } = findDepartment;
                    if(data) {
                        const { rating_progress = {} } = data;
                
                        setProgress(rating_progress?.id);
                        setValue('progress_rate', rating_progress?.id);
                        setStart({
                            ...star,
                            progress_rate: rating_progress?.id
                        });
                    }
                }
            }
        }else{  
            const { DATA = {} } = dataDetailRate;
            
            const { rating_progress = {} } = DATA;

            setProgress(rating_progress?.id);
                setValue('progress_rate', rating_progress?.id);
                setStart({
                    ...star,
                    progress_rate: rating_progress?.id
                });
        }
    };
  
    useEffect(() => {
       handleSetProgessRating();
        setValue('request_deparment', department || []);
        setValue('isDepartmentReview', typeDialog === 'department_reviews');
    }, [dataDetailRate,department,typeDialog]);
   
  
    const handleFillText =(comment, fieldName) => {
        if(fieldName === 'comment_attitude') {
            setTextAttribute(comment);
            clearErrors('comment_attitude');
        }
        if(fieldName === 'comment') {
            setTextComment(comment);
            clearErrors('comment');
        }
        setValue(fieldName, comment);
    };
    const handleOnChange =(fieldName, comment) => {
        if(fieldName === 'comment_attitude') setTextAttribute(comment);
        if(fieldName === 'comment') setTextComment(comment);
        setValue(fieldName, comment);
    };
    const handleChangeStar = (name,value) => {

        clearErrors('request_id');

        if (name === 'quality_of_work') {
            clearErrors('quality_of_work');

            setValue('quality_of_work', value || 0);
            setValue('personal_attitude', star.personal_attitude);
            setValue('progress_rate', progess??0);
            setStart({
                ...star,
                quality_of_work: value || 0,
                progress_rate: progess??0
            });
        }

        if (name === 'personal_attitude') {
            clearErrors('personal_attitude');
            setValue('personal_attitude', value || 0);
            setValue('quality_of_work', star.quality_of_work);
            setValue('progress_rate', star.progress_rate);
            setStart({
                ...star,
                personal_attitude: value || 0,
            });
        }
        // if (name === 'progress_rate') {
        //     clearErrors('progress_rate');

        //     setValue('progress_rate', value || 0);
        //     setValue('personal_attitude', star.personal_attitude);
        //     setValue('quality_of_work', star.quality_of_work);
        // }
    };
    const {values, formState: { errors }, handleSubmit, control ,watch,
        setError, register,reset, methods, getValues, setValue, clearErrors,resetField
    } = useForm({
        resolver: yupResolver(validate)
    });

    useEffect(() => {
        setValue('quality_of_work', 0);
        setValue('personal_attitude', 0);
        setValue('progress_rate', 0);
        handleClearData();
    }, []);

    const handleClearData = () =>{
        setValue('quality_of_work', 0);
        setValue('personal_attitude', 0);
        setValue('progress_rate', 0);
        setStart({
            quality_of_work: 0,
            personal_attitude:0,
            progress_rate: 0
        }); 
        if (department) {
            setDepartment([]);
        }
        setValue('comment', '');
        setValue('comment_attitude', '');
        const arrayKey = ['quality_of_work','personal_attitude','progress_rate','comment','comment_attitude'];
        arrayKey.map( ( key )=>{
            resetField(key,{ keepErrors:false } );
            clearErrors(key);
        });
    };
    useEffect(() => {
        const { isAction } = statusCommon;
        const payload = {
            login: userInfoAruze.login,
            params:{
            limit: filterWork?.params?.limit,
            page: filterWork?.params?.page,
            filter_conditions: filterWork?.params?.filter_conditions,
            }
        };
        if (isAction) {
            if(typeDialog === 'department_reviews' || typeDialog === 'personal_reviews'){
                toastSuccess('Đánh giá công việc thành công');
                location.pathname === '/business-await-review' && dispatch(commonActions.actionCommonRequest({data:payload,key:'request.request',method:'get_data_for_waiting_rate_list_api'}));
            }
            if(type === 'lưu'){
              handleClearData();
              onCloseDialog('save');
            }else{
              handleCallDataDefault();
              handleClearData();
              reset();
              setTextComment('');
              setTextAttribute('');
            }
        }
    }, [statusCommon]);

    const clickInvite = (params) => {
        onClickLeft();
    };

    const handleOnClose = () => {
        setValue('quality_of_work', 0);
        setValue('personal_attitude', 0);
        setValue('progress_rate', 0);
        // setStart({
        //     quality_of_work: 0,
        //     personal_attitude:0,
        //     progress_rate: 0 
        // });
        onCloseDialog();
    };

    useEffect(() => {
        if (openDialog && request_id) {
            reset();
            setTextComment('');
            setTextAttribute('');
            handleCallDataDefault();
        }
    }, [openDialog,request_id, ]);
    
    const handleCallDataDefault = () => {
        const payload = {
            login: userInfoAruze.login,
            id: +request_id,
        };
        if(typeDialog === 'department_reviews'){
          dispatch(commonActions.actionGetDeatailProject({data:payload,key:'request.request',method:'action_open_department_rating'}));
        }
        if(typeDialog === 'personal_reviews'){
            dispatch(commonActions.actionGetDeatailProject({data:payload,key:'request.request',method:'action_open_personal_rating'}));
        }
    };
    const handleSubmitRate = (data) => {
        setType('lưu');
        if (!request_id) {
            setError('request_id', {
                type: 'manual',
                message: 'Chưa lấy ID công việc',
            });
            return;
        }
        if (request_id) {
            const convertDepartment = convertDepartmentList.filter(item=>department.indexOf(item.label) !== -1).map(item=>item.id);
            const { actionCrudRequest } = commonActions;
            if(typeDialog === 'department_reviews'){
              dispatch(actionCrudRequest({
                 data:{
                    login: userInfoAruze.login,
                    id: +request_id,
                    params:{
                        rating_quality_id:isRatingWithQuality ? false : data.quality_of_work,//chat luong cong viec
                        rating_attitude_id:data.personal_attitude,//thai do nhan su icon
                        rating_quality_comment: isRatingWithQuality? false : data.comment,// chat luong cong viec text
                        rating_attitude_comment: data.comment_attitude, //thai do nhan su text 
                        department_id:convertDepartment[0],
                    }
                 },
                 key:'request.request',
                 method:'action_create_department_rating'
              }));
            }
            if(typeDialog === 'personal_reviews'){
                dispatch(actionCrudRequest({
                   data:{
                      login: userInfoAruze.login,
                      id: +request_id,
                      params:{
                          rating_quality_id:isRatingWithQuality ? false : data.quality_of_work,//chat luong cong viec
                          rating_attitude_id:data.personal_attitude,//thai do nhan su icon
                          rating_quality_comment: isRatingWithQuality? false : data.comment,// chat luong cong viec text
                          rating_attitude_comment: data.comment_attitude, //thai do nhan su text 
                      }
                   },
                   key:'request.request',
                   method:'action_update_personal_rating'
                }));
              }
        }
    };
    const {isLoading} = statusCommon;

    const handleChange = (event) =>{
        const {
            target: { value },
        } = event;
        if(value[0] === 'all') return null;

        const nextValue = typeof value === 'string' ? value.split(',') : value;
        setDepartment(nextValue);
        setValue('request_deparment', nextValue);
        if (Array.isArray(nextValue) && nextValue.length > 0) {
            clearErrors('request_deparment');
        }
    };

   const handleRating = () =>{
    setType('');
    const convertDepartment = convertDepartmentList.filter(item=>department.indexOf(item.label) !== -1).map(item=>item.id);
    if(_.isEmpty(getValues('quality_of_work')) && !isRatingWithQuality){
        setError('quality_of_work',{type:'manual',message:'Đánh giá chất lượng công việc'});
    }
    if(_.isEmpty(getValues('personal_attitude'))){
        setError('personal_attitude',{type:'manual',message:'Đánh giá thái độ nhân sự'});
    }
    if(_.isEmpty(getValues('comment')) && !isRatingWithQuality){
        setError('comment',{type:'manual',message:'Nhập nội dung đánh giá'});
    }
    if(_.isEmpty(getValues('comment_attitude'))){
        setError('comment_attitude',{type:'manual',message:'Nhập nội dung đánh giá'});
    }
    if(_.isEmpty(getValues('quality_of_work')) && _.isEmpty(getValues('personal_attitude')) && _.isEmpty(getValues('comment')) && _.isEmpty(getValues('comment_attitude')) && !isRatingWithQuality ) return null;
    if(_.isEmpty(getValues('personal_attitude')) && _.isEmpty(getValues('comment')) && _.isEmpty(getValues('comment_attitude'))) return null;
    const payload ={
        login: userInfoAruze.login,
        id: +request_id,
        params:{
            rating_quality_id: isRatingWithQuality ? false : String(getValues('quality_of_work')),
            rating_attitude_id:String(getValues('personal_attitude')),
            rating_quality_comment: isRatingWithQuality ? false :getValues('comment'),
            rating_attitude_comment:getValues('comment_attitude'),
            department_id:convertDepartment[0],
        }
    };
    if(typeDialog === 'department_reviews'){
        const { actionCrudRequest } = commonActions;
            dispatch(actionCrudRequest({
                data:payload,
                key:'request.request',
                method:'action_create_department_rating'
        }));
    }
    if(typeDialog === 'rating_personal'){
        const { actionCrudRequest } = commonActions;
            dispatch(actionCrudRequest({
                data:payload,
                key:'request.request',
                method:'action_update_personal_rating'
        }));
    }
   }; 

    useEffect(()=>{
        if(dataDetailRate){
            setValue('typeCheck',!isRatingWithQuality);
        }
        // if( Array.isArray(dataDetailRate?.DATA) && dataDetailRate?.DATA?.data_list?.length > 0){
            // if(dataDetailRate?.DATA?.data_list?.length === 1 ){
            // setValue('comment_attitude', '' );
            // setValue('personal_attitude', +dataDetailRate?.DATA?.rating_attitude[0]?.code);
            // setValue('quality_of_work', +dataDetailRate?.DATA?.rating_quality[0]?.code);
            // setValue('progress_rate',+dataDetailRate?.DATA?.rating_progress?.code);
            // setValue('comment', '');
            // setStart({...star,
            // progress_rate:dataDetailRate?.DATA.data_list[0]?.progress_rate ? +dataDetailRate?.DATA.data_list[0]?.progress_rate : 0,
            // quality_of_work:dataDetailRate?.DATA.data_list[0]?.quality_of_work? +dataDetailRate?.DATA.data_list[0]?.quality_of_work :0,
            // personal_attitude:dataDetailRate?.DATA.data_list[0]?.personal_attitude ?  +dataDetailRate?.DATA.data_list[0]?.personal_attitude : 0,
            // })
            // }
        // }
    },[dataDetailRate?.DATA]);

    const isRating = dataDetailRate?.DATA?.departments?.filter(i => i.active === true)?.length !== 1 ? true: false;
    return (
        <>  
            <LoadingHelper 
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle={typeDialog === 'department_reviews' ? 'Đánh giá phòng ban' : 'Đánh giá cá nhân'}
                onCloseDialog={onCloseDialog}
                handleClearData={handleClearData}
                handleSubmit={handleSubmit}
                onClickSave={handleSubmitRate}
                actionBottom
                titleReRating='Đóng'
                bottomRightTitle='Đánh giá'
                rating={isRating}
                hidebutton={true}
                isPopUpRating={true}
                handleRating={onCloseDialog}
                styleReRating={{color: '#005FAF',background:'#fff',border:'1px solid #005FAF'}}
                hideOverFlowY
            >
                <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <Box  className={classes.boxMargin}>
                            
                            <Grid
                                className={classes.multilpleSelect}
                                style={{ padding: '0 0 20px 0' }}
                            >

                                {typeDialog === 'department_reviews' ?
                                    (<Typography style={{ fontWeight: '500', color: colors.systemBlack, fontSize: 18, marginBottom: 12 }}>
                                        Đánh giá cho phòng ban <span style={{
                                            color: '#F64E60',
                                            fontSize: 14
                                        }}>*</span>
                                    </Typography>) :
                                    (<Typography style={{ fontWeight: '500', color: colors.systemBlack, fontSize: 18 }}>
                                        Người thực hiện <span style={{
                                            color: '#F64E60',
                                            fontSize: 14
                                        }}>*</span>
                                    </Typography>)}
                                <div>
                                { typeDialog === 'department_reviews' ? (
                                    <Box style={{ position: 'relative', width: '100%' }}>
                                        <FormControl sx={{ width: '100%', height: 40 }} error={!!errors.request_deparment}>
                                            <Select
                                                defaultValue={department?.length > 0 ? department[0] : ''}
                                                style={{ height: 40 }}
                                                className={classes.selectMulti}
                                                // multiple
                                                value={department}
                                                name={'request_deparment'}
                                                control={control}
                                                MenuProps={MenuProps}
                                                onChange={(event)=>handleChange(event)}
                                                sx={{
                                                    '& .MuiOutlinedInput-notchedOutline': {
                                                        borderColor: errors?.request_deparment ? '#EE0000 !important' : undefined,
                                                    },
                                                    '&:hover .MuiOutlinedInput-notchedOutline': {
                                                        borderColor: errors?.request_deparment ? '#EE0000 !important' : undefined,
                                                    },
                                                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                                        borderColor: errors?.request_deparment ? '#EE0000 !important' : undefined,
                                                    },
                                                }}
                                                displayEmpty
                                                renderValue={(selected) => {
                                                    if (!selected?.length > 0) {
                                                        return <em style={{ color: '#7C8694', fontStyle: 'normal' }}>Chọn phòng ban</em>;
                                                    }
                                                    return selected;
                                                }}
                                            >
                                                {Array.isArray(convertDepartmentList) &&
                                                    convertDepartmentList?.length > 0 &&
                                                    convertDepartmentList.map((item) => {
                                                        const { active }  = item?.data;
                                                        return (
                                                            <MenuItem
                                                                key={`${item?.label}-name`}
                                                                value={item.label}
                                                                disabled={!active}
                                                            >
                                                                <ListItemText primary={item?.label} disabled={!active}/>
                                                            </MenuItem>
                                                        );
                                                    })}
                                            </Select>
                                            {!!errors.request_deparment && (
                                                <FormHelperText style={{color: '#EE0000', fontSize: 12, marginTop: 0}}>{errors.request_deparment?.message}</FormHelperText>
                                            )}
                                        </FormControl>

                                        {department?.length > 0 && (
                                            <IconButton
                                                size="small"
                                                onClick={() => {
                                                    setDepartment([]);
                                                    setValue('request_deparment', []);
                                                }}
                                                style={{
                                                    position: 'absolute',
                                                    right: 30,
                                                    top: '50%',
                                                    transform: 'translateY(-50%)',
                                                    zIndex: 1,
                                                    padding: 10,
                                                    width: 12,
                                                    height: 12,
                                                    color: '#888',
                                                }}
                                            >
                                                <ClearIcon fontSize="small" />
                                            </IconButton>
                                        )}
                                    </Box>
                                ) :
                                  <div className={classes.boxProfile}>
                                    <img 
                                       src={dataDetailRate?.DATA?.reviewee?.avatar ? `${dataDetailRate?.DATA?.reviewee?.avatar}?login=${getUserLoginForUrl()}&token=${getTokenAzure()}` : images?.avatarDefault}
                                       width={54} height={54}
                                       style={{borderRadius: '50%'}}
                                    />
                                    <div style={{ marginLeft: 16 }}>
                                       <Typography className={classes.textAccountName}>
                                       {dataDetailRate?.DATA?.reviewee?.name || ''}
                                     </Typography>
                                     <Typography className={classes.textAccountIcon}>
                                       {dataDetailRate?.DATA?.reviewee?.user_department.name || ''}
                                     </Typography>
                                    </div>
                                   </div>}
                                </div>
                            </Grid>
                            </Box>
                            <Box  className={classes.boxMargin}>
                                <RatingStartHelper
                                    size="large"
                                    isInfo
                                    row
                                    boxStyle={{ ...styles?.boxStyle }}
                                    txtStyle={styles?.txtStyle}
                                    defaultValue={star.progress_rate}
                                    name="progress_rate"
                                    control={control}
                                    handelChangeValue={handleChangeStar}
                                    readOnly
                                    text="Tiến độ công việc"
                                    process
                                    require
                                    // error={_.get(errors, 'progress_rate', '')}
                                />
                            </Box>
                            <Divider style={{ margin: '24px 0' }} />
                            <Box  className={classes.boxMarginAttitude}>
                                <RatingStartHelper
                                    size="large"
                                    isInfo
                                    boxStyle={{ ...styles?.boxStyle, marginBottom: 12 }}
                                    txtStyle={styles?.txtStyle}
                                    defaultValue={star?.personal_attitude}
                                    name="personal_attitude"
                                    control={control}
                                    handelChangeValue={handleChangeStar}
                                    text="Thái độ nhân sự"
                                    attribute
                                    error={_.get(errors, 'personal_attitude', '')}
                                    require
                                />
                                <TextFieldDefault 
                                    placeholder='Nhập nội dung đánh giá'
                                    control={control}
                                    multiline
                                    rows={4}
                                    name='comment_attitude'
                                    error={_.get(errors, 'comment_attitude', '')}
                                    textDefault={textCommentAttribute}
                                    handleOnChange={handleOnChange}
                                    isNoLabel
                                    maxLength={500}
                                />
                                <Box className={classes.boxMargin} style={{
                                    marginTop: 8
                                }}>
                                    <span 
                                        className={classes.textFill} 
                                        onClick={(e) => handleFillText(comentDefault.attribute[star.personal_attitude]?.coment1 , 'comment_attitude')}>
                                        {comentDefault.attribute[star.personal_attitude]?.coment1}
                                    </span>
                                    <span 
                                        className={classes.textFill} 
                                        onClick={(e) => handleFillText(comentDefault.attribute[star.personal_attitude]?.coment2, 'comment_attitude')}>
                                        {comentDefault.attribute[star.personal_attitude]?.coment2}
                                    </span>
                                </Box>
                            </Box>
                            <Divider style={{ margin: '24px 0' }} />
                            {
                            !dataDetailRate?.VIEWS?.fields?.find( view => view.key ==='quality_block')?.invisible &&  
                            <>
                             <Box className={classes.boxMargin}>
                                <RatingStartHelper 
                                    size="large"
                                    boxStyle={{ ...styles?.boxStyle, ...styles?.boxStarLeft }}
                                    name="quality_of_work"
                                    quality
                                    defaultValue={star?.quality_of_work}
                                    handelChangeValue={handleChangeStar}
                                    txtStyle={styles?.txtStyle}
                                    control={control}
                                    text="Chất lượng công việc"
                                    error={_.get(errors, 'quality_of_work', '')}
                                    require
                                />
                            </Box>
                            <TextFieldDefault 
                                placeholder='Nhập nội dung đánh giá'
                                control={control}
                                multiline
                                rows={4}
                                name='comment'
                                error={_.get(errors, 'comment', '')}
                                textDefault={textComment}
                                handleOnChange={handleOnChange}
                                isNoLabel
                                maxLength={500}
                            />
                            <Box className={classes.boxMargin} style={{
                                margin: '8px 0'
                            }}>
                                <span className={classes.textFill} 
                                    onClick={(e) => handleFillText(comentDefault.quality[star.quality_of_work]?.coment1, 'comment')}
                                >
                                    {comentDefault.quality[star.quality_of_work]?.coment1}
                                </span>
                                <span className={classes.textFill} 
                                    onClick={(e) => handleFillText(comentDefault.quality[star.quality_of_work]?.coment2, 'comment')}>
                                    {comentDefault.quality[star.quality_of_work]?.coment2}
                                </span>
                            </Box>
                            </>
                            }
                        </Box>
                    </Grid>
                </Grid>
            </DialogComponent>
        </>
    );
}
const styles = {
    boxStyle: {
        width: '100%',
    },
    txtStyle: {
        padding: 0,
        float: 'left',
        fontWeight: 'bold',
    },
    boxStarLeft: {
        width: '100%',
        borderRadius: '5px 0px 0px 5px'
    },
    boxStarRight: {
        borderRadius: '0px 5px 5px 0px'
    },
    textArea: {
        width: '100%',
        marginTop: 20
        , marginBottom: 20
    },
};
export default compose(
    memo,
)(WorkRateHelper);