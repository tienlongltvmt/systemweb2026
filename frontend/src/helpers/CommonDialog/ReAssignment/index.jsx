import React, {useEffect} from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Input } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import TextFieldDefault from '@helpers/CommonDialog/TextFieldDefault';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { connect,useSelector, useDispatch } from 'react-redux';
import * as searchActions from '@actions/search';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import * as workActions from '@actions/work';
import * as userAction from '@actions/user';
import {getModelName} from '@constants/shared';
import { LoadingHelper } from '@helpers/index';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import * as departmentAction from '@actions/department';

function ReAssignmentHelper (props) {
    const classes = useStyles();
    const {content, icon, onClick, onCloseDialog, openDialog, onClickSaveReAssignment, } = props;

    const dispatch = useDispatch();
    const userInfoAruze = getUserInfoAruze();

    const dataListPersonnel = useSelector(state => state.personnel?.dataListPersonnel);
    const dataSearch = useSelector(state => state.search.dataSearch);
    const statusSearch = useSelector(state => state.search.status);
    const listDepartmentByServiceId = useSelector(state => state.department.dataListDepartmentByServiceId) || [];
    const listDepartment = useSelector(state => state.department.dataListDepartment);
    const workStatus = useSelector(state => state.work.status);
    const listUserAssign = useSelector(state => state.user.dataAssignUser);


    const listConvertUserAssign = !_.isEmpty(listUserAssign) ? listUserAssign.map((item) => ({ // nguoi thuc hien
        id: item.id,
        value: item.id,
        label: ` ${item?.name}`,
        description: item?.department_name ? `${item?.department_name}` : '',
    })) : [];

    
    const listConvertDataSearch = (!_.isEmpty(dataSearch) && statusSearch.isSearchUser) ? ( dataSearch.map((item) => ({
        id: item.id,
        value: item.id,
        label: `${item.name}`,
        description: item?.department_name ? `${item?.department_name}` : '',
    }))) : listConvertUserAssign;

    // phong ban thuc hien
    const listConvertDepartment = listDepartment && listDepartment.map((item) => ({
        id: item.id,
        value: item.id,
        label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
        description: item?.name_grand_parent ? `${item?.name_parent} (${item?.name_grand_parent})` : `${item?.name_parent}`,
    })); 

    const listConvertDepartmentByServiceId = !_.isEmpty(listDepartmentByServiceId) ? listDepartmentByServiceId.map((item) => ({
        id: item.id,
        value: item.id,
        label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
        description: item?.name_grand_parent ? `${item?.name_parent} (${item?.name_grand_parent})` : `${item?.name_parent}`,
    })) : listConvertDepartment; 
    const listConvertDataSearchDepartmentByServiceId = (!_.isEmpty(dataSearch) && statusSearch.iSearchDepartment) ? ( dataSearch.map((item) => ({
        id: item.id,
        value: item.id,
        label: item?.code ? `[${item.code}] ${item?.name}` : `${item?.name}`,
        description: item?.name_grand_parent ? `${item?.name_parent} (${item?.name_grand_parent})` : `${item?.name_parent}`,
    }))) : listConvertDepartmentByServiceId;

    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue
    } = useForm({
        resolver: yupResolver(validate)
    });

    useEffect(() => {
        const {isWorkReassign} = workStatus;
        if(isWorkReassign) {
            reset({user_id: null, comment: ''});
            onCloseDialog();
            // dispatch(workActions.resetWork());
        }
    }, [workStatus]);
    const {isLoading} = workStatus;

    let paramsSearchDefault = {
        login: userInfoAruze.login ,
        modelName: false,
        key_word: '',
        limit: 100
    };
    const [isSearching, setIsSearching] = React.useState(false);
    const [searchKey, setSearchKey] = React.useState('')
    const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault)

    React.useEffect(() => {
        if (!_.isEmpty(searchKey) && paramsSearch.modelName ) {
            const timeOutId = setTimeout(() => {
                    dispatch(searchActions.search({...paramsSearch}))
             }, 700);
            return () => clearTimeout(timeOutId);
        }
        },[searchKey]
    )

    const onChangeSearch = (params) => {
        const selected = getValues('user_id');
        if (!_.isEmpty(params?.inputValue)) {
            setIsSearching(true);
            let filterSearch = {
                ...paramsSearch,
                modelName: getModelName(params.fieldName),
                key_word: _.trim(params?.inputValue),
            }
            if (params.fieldName === 'user_id' && getValues('assign_department')?.value) {
                setParamsSearch({
                    ...filterSearch,
                    filter_domain_ad: Number(getValues('assign_department').value),
                });
            }

            if (params.fieldName === 'assign_department') {
                setParamsSearch({
                    ...filterSearch
                });
            }
            setSearchKey(_.trim(String(params.inputValue)))
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setSearchKey('')
            dispatch(searchActions.resetSearch());
        }
    };
    const handleChangeAssignDepartment = (params) => {
        if (params?.value) {
            setValue('user_id','')
            dispatch(userAction.getAssignUser({
                login:userInfoAruze?.login,
                assign_department_id: Number(params.value),
                project_management_id: false,
                limit: 100,
                page: 1}));
        }
    };

    useEffect(() => {
        const isSearch = statusSearch?.isLoading;
        if (!isSearch) {
            setIsSearching(false);
        }
    }, [statusSearch]);
    const getDepartmentInfo=()=>{
        const { getListDepartment } = departmentAction;
        dispatch(getListDepartment({
            limit:100,
            page:1,
            login:userInfoAruze?.login,
        }))
    };
    useEffect(() => {
       if(openDialog){
            getDepartmentInfo();
            const userDepartment = {id: userInfoAruze.department_id, label: userInfoAruze.department_name, value: userInfoAruze.department_id}
            setValue('assign_department',userDepartment)
            handleChangeAssignDepartment(userDepartment)
       }
    }, [openDialog]);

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
                dialogTitle="Phân công lại"
                onCloseDialog={onCloseDialog}
                onClickSave={onClickSaveReAssignment}
                actionBottom
                bottomLeftTitle='Hủy bỏ'
                bottomRightTitle='Phân công lại'
                onClickLeft={onCloseDialog}
                handleSubmit={handleSubmit}
            >

                 <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require
                                control={control}
                                name='user_id'
                                dataOption={isSearching ? [] : listConvertDataSearch}
                                isSearching={isSearching}
                                placeholder='Người nhận việc'
                                label='Người nhận việc'
                                error={_.get(errors, 'user_id', '')}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                            <SelectFieldDefault
                                require
                                handleChange={handleChangeAssignDepartment}
                                control={control}
                                isSearching={isSearching}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                dataOption={isSearching ? [] : listConvertDataSearchDepartmentByServiceId}
                                label='Chọn phòng ban'
                                placeholder='Chọn phòng ban'
                                name='assign_department'
                                error={_.get(errors, 'assign_department', '')}
                            />
                        </Box>
                    </Grid>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                             <TinyMCEFieldCustom 
                                    require
                                    requireSignal
                                    title ='Nội dung cần phân công lại'
                                    placeholder='Nội dung cần phân công lại'
                                    control={control}
                                    handleOnChange={handleOnChangeText}
                                    multiline
                                    rows={3}
                                    name='comment'
                                    error={_.get(errors, 'comment', '')}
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
)(ReAssignmentHelper);