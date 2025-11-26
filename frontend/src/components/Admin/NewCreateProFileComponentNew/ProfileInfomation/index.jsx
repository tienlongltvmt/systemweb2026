import React, { memo, useEffect, useState } from 'react';
import { Box, Grid } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { useSelector } from 'react-redux';
import {
    convertObjectValue,
    convertDateStringToLocal,
    convertDataListDetail,
    convertDataListDescription,
    convertDateStringLocalToISOUTC,
} from '@constants/shared';
import { TextFieldDefault } from '@helpers/';
import { useParams } from 'react-router';
import { DatePickerHelper } from '@helpers/';
import * as userAction from '@actions/user';
import { getListDepartmentApi } from '@services/apis/department';
import { getUserInfoAruze } from '@commons/storage';
import moment from 'moment';
import { toastFail } from '@commons/utils';
import { useDispatch } from 'react-redux';
import { getDefaultAssignUser } from '@services/actions/personnel';
import { getAssignUserApi } from '@services/apis/user';
import { actionResetDeadline, getDeadline } from '@services/actions/config';

const convertDataOptionTrueFormat = (option) => {
    return {
        id: option.id,
        value: option.name,
        label: option.name,
        code: option.code,
    };
};
const ProfileInfomation = (props) => {
    const classes = useStyles();
    const { id } = useParams();
    const dispatch = useDispatch();
    const {
        setChangeDataCustom,
        errors,
        control,
        getValues,
        onChangeSearch,
        isSearching,
        setValue,
        clearErrors,
        setErrorElementId,
        watch,
        isDisabled,
        getDeadLineRequest
    } = props;
    const login = getUserInfoAruze()?.login;
    const [listDepartment, setListDepartment] = useState([]);
    const [departmentId,setDepartmentId] = useState();
      // params search user
    const [isSearchingUser,setIsSearchingUser] = useState(false);
    const [isGetSearchUser,setIsGetSearchUser] = useState(false);
    const [paramsSearchUser,setParamsSearchUser] = useState(null);
    const [dataListSearchUser,setDataListSearchUser] = useState();
    //   
    const dataDeadline = useSelector(state => state.config.dataDeadline);
    const statusConfig = useSelector(state => state.config.status);
    const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};
    const statusSearch = useSelector((state) => state.search.status);
    const statusPerson = useSelector((state) => state.personnel.status);
    const dataSearch = useSelector((state) => state.search.dataSearch);
    const dataDefaultAssignUser = useSelector(state => state.personnel?.dataAssignUser);
    const { DATA = {} } = dataWorkDetailNewV2;
    const { DATA: dataNew = {} } = DATA;
    const { attribute_value_ids = [] } = dataNew;

    useEffect(() => {
        handleSetDetailValue(dataNew);
    }, [dataNew]);

    const handleSetDetailValue = (data) => {
        const {
            service_id,
            request_type = {},
            category_id,
            attribute_value_ids = [],
            related_fund_id,
            project_id = {},
            user_id = {},
            milestone_id = {},
            deadline_date = '',
            assign_department_id = {},
        } = data;
        const detailService = convertObjectValue(service_id, true);
        const detailType = convertObjectValue(request_type, true);
        const detailCategory = convertObjectValue(category_id, true);
        const detailProject = convertObjectValue(project_id, true);
        const detailUser = convertObjectValue(user_id, true);
        const detailDepartment = convertObjectValue(assign_department_id, true);
        const detailMilestone = convertObjectValue(milestone_id, true);
        const deadline  = convertDateStringToLocal(deadline_date)
        setValue('service_id', detailService);
        setValue('type_id', detailType);
        setValue('category_id', detailCategory);
        setValue('related_fund_id', related_fund_id?.name);
        setValue('project_id', detailProject);
        setValue('user_id', detailUser);
        setValue('milestone_id', detailMilestone);
        setValue('department_id', detailDepartment);
        setValue('deadline_date', deadline);
        setDepartmentId(detailDepartment?.id)
        // to do check other service and type ==> end update cms not workflow
        getDepartmentWithTypeId(detailType?.id)
        if(request_type?.undefined){
            setValue('isNotWorkflow',true)
        }
        attribute_value_ids.map((item, index) => {
            setValue(`attribute-${item.id}`, {
                id: item.id,
                value: item.id,
                label: item.name,
                code: item.code,
            });
        });
    };

    useEffect(() => {
        if (!id) {
            handleRefresh();
        }
    }, [id]);

    const handleRefresh = () => {
        setValue('service_id', null);
        setValue('request_type', null);
        setValue('category_id', null);
    };

    const isReadOnly = id ? true : false;

    const handleChangeService = (event) => {
        setChangeDataCustom('service_id', event);
        setValue('type_id', '');
        setValue('category_id', '');
    };
    const handleChangeType = (event) => {
        setChangeDataCustom('type_id', event);
        setValue('is_fund', event?.is_fund);
        setValue('category_id', '');
        getDepartmentWithTypeId(event?.id)
        if (!event?.is_fund) {
            clearErrors('budget_lines');
            clearErrors('fund_reason_id');
            clearErrors('short_name');
            setValue('isAdvance', false);
            // để hiển thị default tab đầu tiên
            setErrorElementId('name_request');
        }
        Array.isArray(listConvertAttribute) &&
            listConvertAttribute.map((item) => {
                setValue(`attribute-${item?.id}`, '');
            });
    };

    const getDepartmentWithTypeId = (id) => {
        const payload = {
            key_word: "",
            limit: 20,
            login,
            model: "hr.department",
            modelName: "department",
            request_type_id: id ? + id : false,
            type_menu: "cms",
        }
        searchApi(payload)
        .then((response) => {
            const { result = {} } = response?.data;
            const { RESULT = '', list_result = [] } = result;
            if (RESULT === 'SUCCESS') {
                const newArr = convertDataListDescription(list_result);
                setListDepartment(newArr);
            }
        })
        .catch((err) => {
            console.error(err);
        })
    }


    // const getDepartmentList = async () => {
    //     try {
    //         const payload = {
    //             limit: 20,
    //             login,
    //             page: 1,
    //         };
    //         const response = await getListDepartmentApi(payload);
    //         const { data = {} } = response;
    //         const { result = {} } = data;
    //         const { RESULT = '', list_department = [] ,MESSAGE=""} = result;
    //         if (RESULT === 'SUCCESS') {
    //             const newData =
    //                 list_department?.length > 0 ? convertDataListDescription(list_department) : [];
    //             setListDepartment(newData);
    //         }else{
    //             toastFail(MESSAGE ? MESSAGE :"Đã có lỗi xảy ra");
    //         }
    //     } catch (error) {
    //         toastFail(error?.data?.message ? error?.data?.message : 'Đã có lỗi xảy ra');
    //         console.error(error);
    //     }
    // };

    // useEffect(() => {
    //     getDepartmentList();
    // }, []);
    const isShowFieldNotWorkflow = getValues().isNotWorkflow;
    const listViewDepartments =
        !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
            ? convertDataListDescription(dataSearch)
            : listDepartment;
    const listUserAssign = useSelector(state => state.user.dataAssignUser);
    const listConvertUserAssign = !_.isEmpty(listUserAssign) ? convertDataListDetail(listUserAssign, true) : [];
    
    const handleChangeDepartment = (event) => {
        if (event?.value) {
          setDepartmentId(event?.value)
          getAssignUserInfo(event?.value)
        //   getDeadLineRequest({department_id:event?.value})
        } else {
            dispatch(userAction.resetAssignUser());
        }
        setValue('deadline_date','none');
        setValue('user_id',null);

    };
    const getAssignUserInfo = (department_id) => {
        dispatch(getDefaultAssignUser({
            login,
            category_id:+getValues()?.category_id?.id,
            department_id:+department_id,
            type_id:+getValues()?.type_id?.id,
            request_type:"cms",
            attribute_ids:[],
            attribute_value_ids:[],
            unit_code_id:false
          }))
    }
    const isEdit = id && isDisabled ? true : false

    // useEffect(() => {
    //     if(listUserAssign?.length > 0 && _.isEmpty(getValues().user_id)){
    //       const adminUserInfo = listUserAssign.find(item => item.is_admin)
    //       if(!_.isEmpty(adminUserInfo)){
    //         setValue('user_id',convertObjectValue(adminUserInfo,true))
    //       }
    //     }
    //   },[listUserAssign])
    const handleChangeUser = (event) => {
        if(event?.detail){
            const newDetail = {
                id:event?.detail?.department_id,
                name:event?.detail?.department_name,
                code:event?.detail?.barcode
            }
            const departmentUser = convertObjectValue(newDetail)
            setValue('department_id',departmentUser)
        }
    }

    useEffect(() => {
        if(departmentId){
            const payload = {
                login: login,
                assign_department_id: Number(departmentId),
                project_management_id: false,
                limit: 20,
                page: 1,
                get_admin: true,
                default_urgency: '1',
                date_created: convertDateStringLocalToISOUTC(
                    moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
                ),
            };
            dispatch(userAction.getAssignUser(payload));
        }
    },[departmentId])

    useEffect(() => {
        const { isGetDefaultAssign } = statusPerson
        if(isGetDefaultAssign && dataDefaultAssignUser){
            const { user_id = false} = dataDefaultAssignUser
            if(user_id){
                setValue('user_id',convertObjectValue(user_id,true))
            }
        }   
    },[statusPerson])


    const getSearchUser = (payload) => {
        getAssignUserApi(payload)
        .then((response)=>{
            const { data ={} } = response
            const { result = {} } = data
            console.log(result,"result");
            const { RESULT , MESSAGE , list_user = []} = result
            if(RESULT === "SUCCESS"){
                const newData = convertDataList(list_user,true)
                console.log(newData,"newData");
                setDataListSearchUser(newData)
            }else{
            toastFail(MESSAGE ? MESSAGE :'Đã có lỗi xảy ra')
            }
        })
        .catch(errors => {
            toastFail('Đã có lỗi xảy ra')
            console.error(errors)
        })
        .finally(()=>{
            setIsGetSearchUser(true)
            setIsSearchingUser(false)
        })
    }

    const onChangeSearchUser = (data) => {
        const { inputValue = ''} = data
        if(inputValue){
            setIsSearchingUser(true)
            const payload = {
                login: login,
                assign_department_id: Number(getValues()?.department_id?.id),
                project_management_id: false,
                limit: 20,
                page: 1,
                get_admin: true,
                default_urgency: '1',
                date_created: convertDateStringLocalToISOUTC(
                    moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
                ),
                name:inputValue
            }
            setParamsSearchUser(payload)
        }
        if(_.isEmpty(inputValue)){
            setIsGetSearchUser(false);
            setIsSearchingUser(false);
            setParamsSearchUser(null);
            setDataListSearchUser([]);
        }
    }
    useEffect(() => {
        if (paramsSearchUser) {
            const timeOutId = setTimeout(() => {
                console.log(paramsSearchUser,"paramsSearchUser");
               getSearchUser(paramsSearchUser)
            }, 700);
            return () => clearTimeout(timeOutId);
            }
    }, [paramsSearchUser])

    const listOptionsUserAssign =  (!_.isEmpty(dataListSearchUser) && isGetSearchUser) ? dataListSearchUser : listConvertUserAssign;




    useEffect(() => {
        const {isGetDeadline} = statusConfig;
        if (isGetDeadline && dataDeadline) {
            setValue('deadline_date', convertDateStringToLocal(dataDeadline));
            dispatch(actionResetDeadline())
        }
    }, [statusConfig]);

    
    return (
        <Box className={classes.root}>
            {/* <Typography className={classes.heading}>Thông tin hồ sơ</Typography> */}
            <Grid item container className={classes.listInfomation}>
                <Grid md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <SelectFieldDefault
                            require
                            placeholder="Chọn nhóm chức năng"
                            label="Nhóm chức năng"
                            handleChange={handleChangeService}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            control={control}
                            // dataOption={isSearching ?   [] : listConvertDataSearchService}
                            name="service_id"
                            error={_.get(errors, 'service_id', '')}
                            isDisable={isReadOnly}
                            id="service_id"
                        />
                    </Box>
                </Grid>
                <Grid md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <SelectFieldDefault
                            require
                            placeholder="Chọn chức năng nhiệm vụ"
                            label="Chức năng nhiệm vụ"
                            handleChange={handleChangeType}
                            control={control}
                            readOnly={getValues('service_id')?.value ? false : true}
                            // dataOption={isSearching ? [] : listConvertDataSearchTheme}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            name="type_id"
                            error={_.get(errors, 'type_id', '')}
                            isDisable={isReadOnly}
                            id="type_id"
                        />
                    </Box>
                </Grid>
                <Grid md={4} xs={12}>
                    <Box className={classes.boxSelect}>
                        <SelectFieldDefault
                            require
                            placeholder="Chọn loại công việc"
                            label="Loại công việc"
                            control={control}
                            readOnly={getValues('type_id')?.value ? false : true}
                            handleChange={(event) => setChangeDataCustom('category_id', event)}
                            onChangeSearch={_.debounce(onChangeSearch, 200)}
                            isSearching={isSearching}
                            // dataOption={isSearching ? [] : listConvertDataSearchCategory}
                            name="category_id"
                            error={_.get(errors, 'category_id', '')}
                            isDisable={isReadOnly}
                            id="category_id"
                        />
                    </Box>
                </Grid>
            </Grid>
            <Grid className={classes.listInfomationAttributes}>
                {attribute_value_ids.map((item, index) => {
                    return (
                        <Grid md={4} xs={12}>
                            <Box className={classes.boxSelect}>
                                <SelectFieldDefault
                                    // require
                                    label={item.attribute?.name || item.name}
                                    placeholder={`Chọn ${item.name}`}
                                    handleChange={(event) => {
                                        setChangeDataCustom('attributes', {
                                            position: index,
                                            value_id: event,
                                            attribute: item,
                                        });
                                    }}
                                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                                    control={control}
                                    dataOption={item.value_ids || []}
                                    name={`attribute-${item.id}`}
                                    isDisable={isReadOnly}
                                />
                            </Box>
                        </Grid>
                    );
                })}
                {dataNew && dataNew.related_fund_id && dataNew?.related_fund_id.id !== 0 && (
                    <Grid md={4} xs={12} className={classes.GridFiled}>
                        <TextFieldDefault
                            isNoLabel={false}
                            title="Tờ trình liên quan"
                            placeholder="Nhập mã tờ trình liên quan" 
                            control={control}
                            name="related_fund_id"
                            disabled={isReadOnly}
                            // handleOnBlur={handleOnBlur}
                            requireSignal
                            // handleOnChange={(_,val)=>onChangeSearch({fieldName:"fund_info",inputValue:val})}
                            error={_.get(errors, 'related_fund_id', '')}
                        />
                    </Grid>
                )}
            </Grid>
            {isShowFieldNotWorkflow && (
                <Grid item container className={classes.listInfomation}>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            <SelectFieldDefault
                                require
                                handleChange={handleChangeDepartment}
                                placeholder="Chọn đơn vị phê duyệt"
                                label="Đơn vị phê duyệt"
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                control={control}
                                dataOption={isSearching ? [] : listViewDepartments}
                                name="department_id"
                                error={_.get(errors, 'department_id', '')}
                                isDisable={isEdit}
                                id="department_id"
                                readOnly={getValues('type_id')?.value && getValues('category_id')?.value ? false : true}
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            <SelectFieldDefault
                                require
                                placeholder="Chọn người phê duyệt"
                                label="Người phê duyệt"
                                control={control}
                                handleChange={handleChangeUser}
                                readOnly={getValues('department_id')?.value ? false : true}
                                dataOption={isSearchingUser ? [] : listOptionsUserAssign}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearchingUser}
                                name="user_id"
                                error={_.get(errors, 'user_id', '')}
                                isDisable={isEdit}
                                id="user_id"
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelectDateLine}>
                            <DatePickerHelper
                                id="deadline_date"
                                require
                                requireSignal
                                isNoLabel={false}
                                title="Deadline yêu cầu"
                                placeholder="Chọn deadline yêu cầu"
                                control={control}
                                // handleChangeDate={(e) =>handleChangeDeadline(e)}
                                name="deadline_date"
                                error={_.get(errors, 'deadline_date', '')}
                                selectTimeStamp
                                defaultValue={getValues().deadline_date}
                                minDate={new Date()}
                                disabled={isEdit}
                            />
                        </Box>
                    </Grid>
                </Grid>
            )}
            {_.get(watch('project_id'), 'id', false) && (
                <Grid item container className={classes.listProjectInfo}>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            <SelectFieldDefault
                                require={false}
                                placeholder=""
                                label="Dự án"
                                // handleChange={handleChangeService}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                control={control}
                                // dataOption={isSearching ?   [] : listConvertDataSearchService}
                                name="project_id"
                                error={_.get(errors, 'project_id', '')}
                                isDisable={isReadOnly}
                                id="project_id"
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            <SelectFieldDefault
                                require={false}
                                placeholder=""
                                label="Cột mốc"
                                handleChange={handleChangeType}
                                control={control}
                                readOnly={getValues('milestone_id')?.value ? false : true}
                                // dataOption={isSearching ? [] : listConvertDataSearchTheme}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                name="milestone_id"
                                error={_.get(errors, 'milestone_id', '')}
                                isDisable={isReadOnly}
                                id="milestone_id"
                            />
                        </Box>
                    </Grid>
                    <Grid md={4} xs={12}>
                        <Box className={classes.boxSelect}>
                            <SelectFieldDefault
                                require={false}
                                placeholder=""
                                label="Người thực hiện"
                                control={control}
                                readOnly={getValues('user_id')?.value ? false : true}
                                handleChange={(event) =>
                                    handleChangeFilterProfile('user_id', event)
                                }
                                onChangeSearch={_.debounce(onChangeSearch, 200)}
                                isSearching={isSearching}
                                // dataOption={isSearching ? [] : listConvertDataSearchCategory}
                                name="user_id"
                                error={_.get(errors, 'user_id', '')}
                                isDisable={isReadOnly}
                                id="user_id"
                            />
                        </Box>
                    </Grid>
                </Grid>
            )}

        </Box>
    );
};

export default memo(ProfileInfomation);
