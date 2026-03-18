import * as categoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as projectAction from '@actions/project';
import * as themeAction from '@actions/theme';
import * as uploadFileAction from '@actions/uploadFile';
import * as userAction from '@actions/user';
import * as workAction from '@actions/work';
import * as reasonAction from '@actions/reason';
import * as unitCodeAction from '@actions/unitCode';
import { getUserInfoAruze } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import CreateSubRequestComponent from '@components/Admin/CreateSubRequest';
import {
    bindActionCreators, compose,
} from 'redux';
import * as taskActions from '@actions/task';
import { connect, useDispatch, useSelector } from 'react-redux';
import { withRouter, useHistory, useParams, useLocation } from 'react-router';
import * as moment from 'moment';
import * as React from 'react';
import { useEffect, useState } from 'react';
import * as personnelActions from '@actions/personnel';
import {convertData} from './convertData';
import { setTemplate } from '@commons/storage';
import { actionSaveTemplate } from '@constants/shared';
import { formatDateTimeToUTC } from '../../../constants/shared';
import * as commonActions from '@actions/common';
import { getAllListAttributes } from '@services/actions/configurationTopic';
import * as _ from 'lodash';
import { toastFail } from '@commons/utils';

function CreateSubRequest(props) {
    const {getConfigInfoActionCreators, themeActionCreators,categoryActionCreators,departmentActionCreators,
        userActionCreators, workActionCreators, UploadFileActionCreators, projectActionCreators, unitCodeActionCreators,
        taskActionCreators, reasonActionCreators, personnelActionsCreators , commonActionCreators} = props;
    const dispatch = useDispatch();
    const location = useLocation();
    const [dataClone, setDataClone] = useState(null);
    const [serviceId, setServiceId] = useState(null);
    const [isEmergency, setEmergency] = useState(false);
    const [typeId, setTypeIdId] = useState(null);
    const [urgency, setUrgency] = useState(null);
    const [categoryId, setCategoryId] = useState(null);
    const [projectId, setProjectId] = useState(null);
    const [partnerDepartment, setPartnerDepartment] = useState(null);
    const [assignDepartmentId, setAssignDepartment] = useState(null);
    const [checkedAssignWork, setCheckedAssignWork] = useState(false);
    const [fileUpload, setFileUpload] = useState([]);
    const [createSuccess, setCreateSuccess] = useState(false);
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const [label, setLabel] = React.useState('');
    const [typeMenu, setTypeMenu] = React.useState('task');
    const [parentId, setParentId] = React.useState(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [attrId, setAttrId] = React.useState([]);
    const [attrValueId, setAttrValueId] = React.useState([]);
    const [listAttribute, setListAttribute] = React.useState([]);
    const [requireUnitCode, setRequireUnitCode] = useState(false);
    const [currentUnitCode, setCurrentUnitCode] = useState(false)
    const [currentDateCreate, setCurrentDateCreate] = React.useState('')
    const [checkProcessWorkFlow, setCheckProcessWorkFlow] = useState(false);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [dataViewProcessFlow, setDataViewProcessFlow] = useState('');
    const [shouldUpdateDepartment, setShouldUpdateDepartment] = useState(false);
    const requestAssignState = useSelector((state) => state.requestAssign?.requestAssignState);

    const userInfoAruze =getUserInfoAruze();

    const dataItem = {
        assign_department_id: false,
        category_id: false, // loai cong viec
        service_id: false, // nhom chuc nang
        type_id: false, // chu de
        user_id: false,
        name_request: '',
        request_text: '',
        s_user_id: false,
        date_assigned: '',
        allow_level_pass: false,
        author_department_id: false,
        budget_lines: [],
        chanel_ids: [],
        created_by_id: '',
        date_created: moment(new Date()).format('DD-MM-YYYY HH:mm:ss'),
        deliverables_line: [],
        fund_type: false,
        list_attribute_id: [],
        list_attribute_value_id: [],
        note: false,
        partner_department_id: false,
        personal_responsible_id: false,
        project_id: false,
        reason_id: false,
        short_name: false,
        valid_date: false,
        default_impact: {
            id: 1,
            value: '1',
            label: 'Mức độ quan trọng - Thông thường'
        }, // muc do quan trong
        default_urgency: {
            id: 1,
            value: '1',
            label: 'bình thường',
        }, // muc do uu tien 
        security_level: false,
        is_request_budget: false,
        parent_id: false, // get history
        unit_code_id: false
    };
    const onClickSave = (params) => {
        // todo
        setIsSaveTemplate(params?.isSaveTemplate);

        if (params.isSaveTemplate) {
            if (!params.name_clone || params.name_clone.trim() === '') {
                return toastFail('Chưa nhập tên biểu mẫu');
            }
        }
        
        setIsLoading(true)
        setLabel(params?.name_clone);
        let arrAttrValue = [];
        let arrAttr =[];
        
        const paramCreate = {
            ...dataItem,
            is_private: params.isPrivate,
            assign_department_id: !checkedAssignWork ?Number(params.assign_department_id.value) : false,
            category_id: Number(params.category_id?.value), // loai cong viec
            default_impact: params.default_impact?.value || '1', // muc do quan trong
            default_urgency: params.default_urgency?.value || '1', // muc do uu tien 
            service_id: Number(params.service_id?.value), // nhom chuc nang
            type_id: Number(params.type_id?.value), // chu de
            user_id: Number(params?.user_id?.value), // nguoi thuc hien 
            name_request: params.name_request, // tieu de
            expect_work_result: params?.expect_work_result, // ket qua can dat duoc
            request_text_validate: params.request_text, // mo ta cong viec
            s_user_id: params?.isAssigned ? Number(params.s_user_id?.value) : false,  // nguoi chu tri 
            date_assigned: params.date_assigned ? formatDateTimeToUTC(params.date_assigned) : undefined,
            deadline_date: params.date_assigned ? formatDateTimeToUTC(params.date_assigned) : undefined,
            partner_department_id:  params?.isAssigned ? Number(params.partner_department_id?.value) : false, // Phòng ban chủ trì
            project_id: checkedAssignWork ? Number(params.project_id?.value) : false, // du an
            date_created: params.date_created && params.date_created !== '' ? formatDateTimeToUTC(params.date_created) :moment().utc().format('YYYY-MM-DD HH:mm:ss'), // date line 'YYYY-MM-DD HH:mm:ss' 
            created_by_id: userInfoAruze.uid,
            // list_attribute_id: [],
            // list_attribute_value_id: [],
            parent_id: parentId, // id cha
            type: 'task',
            author_department_id: userInfoAruze?.department_id,
            unit_code_id: requireUnitCode ? Number(params.unit_code_id?.value) : false, // mã đơn vị cơ sở
            list_attribute_id: _.isEmpty(params.attributes) 
                ? [] 
                : params.attributes.map(attr => {
                    arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                    return arrAttr;
                }),
            list_attribute_value_id: _.isEmpty(params.attributes)
                ? [] 
                : params?.attributes.forEach(attr => {
                    if (attr.attribute_value_id?.value) {
                        arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                        return arrAttrValue;
                    }
                    return arrAttrValue;
                }),
            milestone_id: params.milestone_id?.id,
            request_text: params?.request_text ? params?.request_text : '',
            urgency_reason: params?.urgency_reason || '',
            report_period_id: params.report_period_id || '',
            monthly_period_id: params.monthly_period_id || '',
            yearly_period_id: params.yearly_period_id || '',
            kpi_id: params.kpi_id || '',
            performance_standard: params?.performance_standard,
        };

        if (params?.isPlanned) {
            paramCreate.bas_from_date = params?.bas_from_date
                ? formatDateTimeToUTC(params.bas_from_date)
                : undefined;
        } else {
            delete paramCreate.bas_from_date;
        }

        if (params.default_impact?.value === '3') {
            paramCreate.request_password = params?.password_document;
        }

        if (params.number_of_artifacts != null && params.number_of_artifacts !== '') {
            paramCreate.number_of_artifacts = Number(
                String(params.number_of_artifacts).replace(/,/g, '')
            );
        }

        taskActionCreators.createTask({
            login:userInfoAruze?.login,
            data : {...paramCreate, list_attribute_id: arrAttr, list_attribute_value_id: arrAttrValue }
        });
    };
    const history =useHistory();
    const requestId = useParams();
        
    const closeDialog = () => {
        setVisibleDialog(false);
        setTypeDialog('');
    };

    useEffect(() => {
        getConfigInfoActionCreators.resetConfig();
        // Reset task status để tránh trigger redirect từ lần tạo trước
        taskActionCreators.resetTask();
        // Reset listAttribute khi vào màn hình mới
        setListAttribute([]);
        if(_.isEmpty(requestId?.id) || !_.isInteger(Number(requestId?.id))) {
            history.goBack();
        }else {
            getData();
        }
        
        // Cleanup khi unmount để reset sla_normal và performance_standard
        return () => {
            getConfigInfoActionCreators.resetConfig();
            setListAttribute([]);
        };
    }, []);
    const getData = ()=>{
        reasonActionCreators.getListReason({
            login:userInfoAruze?.login,
            limit: 100,
            page: 1
        });
        // projectActionCreators.getListProject({
        //     login:userInfoAruze?.login,
        //     limit: 100,
        //     page: 1
        // });
        getConfigInfoActionCreators.getConfigInfo({ // nhom chuc nang
            login:userInfoAruze?.login,
            config_type: 'service',
            limit: 100,
            page: 1,
            check_config_request_rule: true
        });
        departmentActionCreators.getListDepartment({ // phong ban 
            login:userInfoAruze?.login,
            limit: 100,
            page: 1
        });
        // unitCodeActionCreators.getListUnitCode({
        //     login:userInfoAruze?.login,
        //     limit: 10,
        //     page: 1
        // })
        // personnelActionsCreators.getListPersonnel({ // nguoi thuc hien, nguoi chu tri
        //     limit:100,
        //     page:1
        // });
        workActionCreators.cloneWork({request_id: parseInt(requestId?.id, 10)});
    };
    const listConfig = useSelector(state => state.config.dataConfigInfo);
    const statusConfig = useSelector(state => state.config.status);
    const listService = listConfig?.list_service || [];
    const listTheme = useSelector(state => state.common.dataCommon);
    const listCategory = useSelector(state => state.category.dataListCategory);
    const listAssignDepartment = useSelector(state => state.department.dataAssignDepartmentInfo);
    const dataUserAssign = useSelector(state => state.department.dataUserAssign);
    const listDepartment = useSelector(state => state.department.dataListDepartment);
    const listDepartmentByServiceId = useSelector(state => state.department.dataListDepartmentByServiceId) || [];
    const listUserAssign = useSelector(state => state.user.dataAssignUser);
    const listUrgencyConfig = useSelector(state => state.config.dataUrgencyConfig);
    const listImpactConfig = useSelector(state => state.config.dataImpactConfig);
    const listDataProject = useSelector(state => state.project.dataListProject);
    const listProject = listDataProject?.list_project || [];
    const statusWork = useSelector(state => state.work.status);
    const dataCreateTask = useSelector(state => state.task.dataCreateTask);
    const listUserDepartment = useSelector(state => state.department.dataListUser); // nguoi chu tri
    const dataListTask = useSelector(state => state.task.dataListTask);
    const dataListReason = useSelector(state => state.reason.dataListReason);
    const statusUpload = useSelector(state => state.uploadFile.status);
    const listPersonnel = useSelector(state =>  state.personnel.dataListPersonnel);
    const dataCloneWork = useSelector(state=>state?.work?.dataCloneWork);
    const  dataWorkDetailContent = useSelector(state=>state?.work?. dataWorkDetailContent);
    const dataWorkDetail = useSelector(state=>state?.work?.dataWorkDetail);
    const statusTask = useSelector(state => state.task.status);
    const errorCreateTask = useSelector(state => state.task.create_error)
    const errorClone = useSelector(state => state.work.errorClone);
    const listNewAttribute = useSelector(state => state.configTopic.listAttributes) || [];
    const dataAttributeConfig = useSelector(state => state.config.dataAttributeConfig) || [];
    const dataListUnitCode = useSelector(state => state.unitCode.dataListUnitCode) || []
    const statusConfigGruation = useSelector(state => state.configTopic.status);

    //
    const handleChangeService =(event)=>{
        const serviceId = event?.value;
        setServiceId(event?.value);
        getConfigInfoActionCreators.resetConfig();
        categoryActionCreators.resetCategory();
        departmentActionCreators.resetAssignDepartment();
        userActionCreators.resetAssignUser();
        departmentActionCreators.resetUserDepartment();
        // departmentActionCreators.getListDepartmentByServiceId({
        //     login: userInfoAruze?.login,
        //     filter_domain_service:Number(serviceId),
        //     limit: 100,
        //     page: 1
        // });
        // if(serviceId) {
        //     handleGetThemeList(serviceId)
        // }
    };
    const handleGetThemeList = (id) => {
        const payload = {
            login: userInfoAruze?.login,
            type_menu: 'task',
            service_ids: [parseInt(id)],
            limit: 100, // todo next page select
            page: 1,
            check_config_request_rule: true
        }
        const { getListThemeGroupBy } = themeActionCreators;
        getListThemeGroupBy(payload);
    }
    const handleChangeTheme =(event)=>{
        setListAttribute([]);
        departmentActionCreators.resetAssignDepartment();
        departmentActionCreators.resetUserDepartment();
        userActionCreators.resetAssignUser();
        const typeId = event?.value;
        setTypeIdId(typeId);
    };

    useEffect(()=>{
        if(typeId){
            categoryActionCreators.getListCategory(
                {
                    login:userInfoAruze?.login,
                    type_id: Number(typeId),
                    type_menu: typeMenu,
                    limit: 100,
                    page: 1,
                    check_config_request_rule: true
                });
        }
    },[typeId])
    // useEffect(()=>{
    //     if(serviceId){
    //         const { actionCommonRequest } = commonActionCreators
    //         const payloadTest = {
    //           login: userInfoAruze?.login,
    //           limit:100,
    //           page:1,
    //           params:{
    //             args: [['service_ids', 'in', [parseInt(serviceId)]]]
    //           } 
    //         }
    //         actionCommonRequest({data:payloadTest,key:"request.type",method:'search'})
    //     }
    // },[serviceId])

    useEffect(()=>{
        if(typeId) return handleGetUrgencyImpact(+typeId);
    },[typeId])


    const handleGetUrgencyImpact = (typeId) =>{
        getConfigInfoActionCreators.getUrgencyConfig(
            {
                login:userInfoAruze?.login,
                type_id: Number(typeId),
                request_type: typeMenu,
                config_type: 'urgency'});
        getConfigInfoActionCreators.getImpactConfig(
            {
                login:userInfoAruze?.login,
                type_id: Number(typeId),
                request_type: typeMenu,
                config_type: 'impact'});
    }
    const handleChangeAssignDepartment =(event , userValue)=>{
        const assignDepartmentValue = event?.value;
        setAssignDepartment(assignDepartmentValue);
        const defaultUrgency = '1'
        handleGetDeadLine(defaultUrgency,null,assignDepartmentValue)
        userActionCreators.getAssignUser({
            login:userInfoAruze?.login,
            assign_department_id: Number(assignDepartmentValue),
            project_management_id: false,
            limit: 100,
            page: 1});
        // if (assignDepartmentValue && !userValue && categoryId) {
        //     personnelActionsCreators.getDefaultAssignUser({
        //         login: userInfoAruze?.login,
        //         request_type: 'task',
        //         category_id: categoryId ? Number(categoryId) : false,
        //         type_id: typeId ? Number(typeId) : false,
        //         department_id: Number(assignDepartmentValue),
        //         attribute_value_ids: attrValueId,
        //         attribute_ids: attrId,
        //         unit_code_id: requireUnitCode ? currentUnitCode: false
        //     })
        // }
        if (urgency) {
            getDeadLine({urgency: urgency, 
                assignDepartmentId: assignDepartmentValue, 
                attribute_ids: attrId,
                attribute_value_ids: attrValueId
            });
        }
    };
    const handleChangePartnerDepartment =(event)=>{
        const partnerDepartmentId = event?.value;
        setPartnerDepartment(partnerDepartmentId);
        departmentActionCreators.getUserDepartment({
            login: userInfoAruze?.login,
            limit: 100,
            partner_department_id: Number(partnerDepartmentId),
            page: 1
        });
        getConfigInfoActionCreators.getAttributeConfig(
            {
                login:userInfoAruze?.login,
                request_type: typeMenu,
                config_type: 'attribute',
                type_id: Number(typeId),  // type 
                department_id: partnerDepartmentId ? Number(partnerDepartmentId) : Number(userInfoAruze.department_id)
                // type_id: 1962
            });
    };
    const handleFindUnitCode = (data) => {
        // unitCodeActionCreators.getListUnitCode({
        //     login:userInfoAruze?.login,
        //     limit: 10,
        //     key_work: data,
        //     page: 1
        // })
    }
    const handleChangeProject =(event)=>{
        const projectId = event?.value;
        setProjectId(projectId);
        userActionCreators.getAssignUser(
            {
                login:userInfoAruze?.login,
                assign_department_id: false,
                project_management_id: Number(projectId),
                limit: 100,
                page: 1});
    };
    const handleChangeCategory =(event)=>{
        let arrAttrValue= [];
        for(var i=0; i < dataClone?.attributes?.length; i++) {
            arrAttrValue = [...arrAttrValue, dataClone?.attributes[i]?.attribute_value.find(val => val?.select)?.attribute_value_id]
        }
        setCategoryId(event?.value);
        userActionCreators.resetAssignUser();
        const categoryId = event?.value;
        departmentActionCreators.getAssignDepartmentInfo({
            login: userInfoAruze?.login,
            request_type: typeMenu,
            category_id: Number(categoryId),
            type_id: Number(typeId),
            attribute_ids: _.isEmpty(dataClone?.attributes) ? [] : dataClone?.attributes?.map(attr => attr?.attribute_id?.value),
            attribute_value_ids: [],
            unit_code_id: currentUnitCode
        });
        if (!partnerDepartment && event?.value) {
            getListAttributes({ category_id: Number(event?.value), type_id: Number(typeId) });
        }
        getInfoSLA(typeId, categoryId);

    };
    const handleChangeFile = (listFile) =>{
        setFileUpload(listFile);
    };
    const handleChangeAssignWork =() =>{
        setCheckedAssignWork(!checkedAssignWork);
        userActionCreators.resetAssignUser();
    };
    const handleUnitCode =(unitCode) =>{
        const codeValue = _.isInteger(unitCode?.value) ? unitCode?.value : false
        setCurrentUnitCode(codeValue)
        setRequireUnitCode(!requireUnitCode);
        departmentActionCreators.getAssignDepartmentInfo({
            login: userInfoAruze?.login,
            request_type: 'task',
            category_id: Number(categoryId),
            type_id: Number(typeId),
            attribute_value_ids: attrId,
            attribute_ids: attrValueId,
            unit_code_id: currentUnitCode
        });
    };

    const [open, setOpen] = React.useState(false);
    const handleClickOpen = (dataSubtask) => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };
    const handleChangeUrgency =(event) =>{
        setUrgency(String(event));
        if(event === '2'){
            setEmergency(true);
        }
        handleGetDeadLine(event,categoryId,assignDepartmentId)
    };

    
    const handleGetDeadLine = (urgency,category,assignId,number_of_artifacts) =>{
        let arrAttrValue= [];
        for(var i=0; i < dataClone?.attributes?.length; i++) {
            arrAttrValue = [...arrAttrValue, dataClone?.attributes[i]?.attribute_value.find(val => val?.select)?.attribute_value_id]
        }
        const payload = {
            category_id:category ? category : categoryId ? categoryId : null,
            urgency:urgency ? String(urgency) : '', 
            assignDepartmentId:assignId ? assignId : false, 
            attribute_ids: attrId && attrId?.length > 0 ? attrId : dataClone && dataClone?.attributes?.length > 0  ? dataClone?.attributes.map(attr => attr?.attribute_id?.value) : [],
            attribute_value_ids: attrValueId && attrValueId?.length > 0 ? attrValueId : dataClone && dataClone?.attributes?.length > 0 ? arrAttrValue : [],
            date_created: formatDateTimeToUTC(currentDateCreate), // date line 'YYYY-MM-DD HH:mm:ss'
            number_of_artifacts: number_of_artifacts || null,
        }
        getDeadLine(payload);
    }
    const handleCloneWork =(event)=>{
        const request_id = event?.id;
        const {cloneWork} = workActionCreators;
        cloneWork({request_id});
    };

    const getInfoSLA = (type_id, category_id) => {
        // taskActionCreators.getListTask({
        //     login: userInfoAruze?.login,
        //     type_id: parseInt(type_id),
        //     category_id: parseInt(category_id)
        // });
    };
    const handleChangeAttribute = (attributes) => {
        let arrAttrValue = [];
        let arrAttr = [];
        const list_attribute_id = _.isEmpty(attributes) 
            ? [] 
            : attributes.map(attr => {
                arrAttr = arrAttr.concat(attr?.attribute_id?.value)
                return arrAttr
            });
        const list_attribute_value_id= _.isEmpty(attributes)
            ? [] 
            : attributes.forEach(attr => {
                if (attr.attribute_value_id?.value) {
                    arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                    return arrAttrValue;
                }
                return arrAttrValue;
            });
            setAttrId(arrAttr);
            setAttrValueId(arrAttrValue);
        if (assignDepartmentId) {
            getDeadLine(
                {
                    urgency: '1',
                    assignDepartmentId: assignDepartmentId,
                    attribute_ids: arrAttr,
                    attribute_value_ids: arrAttrValue,
                });
        }
        setShouldUpdateDepartment(true);
        departmentActionCreators.getAssignDepartmentInfo({
            login:  userInfoAruze?.login,
            request_type: 'task',
            parent_id: false,
            category_id: Number(categoryId),
            type_id: Number(typeId),
            attribute_ids: arrAttr,
            attribute_value_ids: arrAttrValue,
            unit_code_id: currentUnitCode
        });
    };
    const getDeadLine = (params) => {
        // if (!checkedAssignWork) {
            getConfigInfoActionCreators.getDeadline({
                login: userInfoAruze?.login,
                type_id: params?.type_id ? Number(params.type_id) : Number(typeId),
                category_id: params?.category_id ? Number(params.category_id) : Number(categoryId),
                default_urgency: params.urgency,
                assign_department: params?.assignDepartmentId ? Number(params.assignDepartmentId) : false,
                attribute_ids: params?.attribute_ids || [],
                attribute_value_ids: [],
                request_type: typeMenu,
                partner_department_id: false,
                project_management_id: false,
                parent_id: false,
                parent_stage_id: false,
                number_of_artifacts: params?.number_of_artifacts ? Number(params.number_of_artifacts) : undefined,
            });
        // }
    };
    const getListAttributes = (data) => {
        const payload = {
          login: userInfoAruze?.login,
          type_menu:'task',
          page:1,
          limit:100,
          ...data
        };
       dispatch(getAllListAttributes(payload));
      };

    useEffect(() => {
        if (statusConfigGruation.isGetListAttribute && listNewAttribute?.attribute?.length > 0) {
           const convertAttr =   Array.isArray(listNewAttribute.attribute) && listNewAttribute.attribute.length > 0 ? listNewAttribute.attribute.map((att)=>{
               // Tìm attribute tương ứng trong dataClone để lấy giá trị đã chọn
               const existingAttr = dataClone?.attributes?.find(attr => attr.attribute_id?.value === att.attribute_id);
               
               return{
                   attribute_id: {id: att.attribute_id, value: att.attribute_id, label: att.attribute},
                   attribute_value:att.value_ids?.map((value)=>{
                       // Kiểm tra xem value này có được chọn trong dataClone không
                       const isSelected = existingAttr?.attribute_value?.some(v => v.attribute_value_id === value.id && v.select);
                       return{
                        attribute_id:value.id,
                        attribute_value_id:value.id,
                        attribute_value:value.name,
                        code:value.code,
                        select: isSelected || false
                       }
                   }),
                   isFund: !att?.is_required,
               }
           }) : [];
            setListAttribute(convertAttr);
        }
    }, [statusConfigGruation.isGetListAttribute, dataClone]);

    // Xử lý khi getAttributeConfig thành công (khi có partner_department_id)
    useEffect(() => {
        // Chỉ xử lý khi có status thành công, có data và có dataClone (để map giá trị đã chọn)
        // Đảm bảo dataClone đã được set và có attributes để map
        // Kiểm tra thêm type_id và category_id để đảm bảo data match với request hiện tại
        if (statusConfig.isGetAttributeConfig && 
            dataAttributeConfig && 
            dataAttributeConfig.length > 0 && 
            dataClone && 
            dataClone.attributes !== undefined &&
            typeId && // Đảm bảo có typeId hiện tại
            categoryId) { // Đảm bảo có categoryId hiện tại
            const convertAttr = Array.isArray(dataAttributeConfig) && dataAttributeConfig.length > 0 ? dataAttributeConfig.map((att) => {
                // Tìm attribute tương ứng trong dataClone để lấy giá trị đã chọn
                const existingAttr = dataClone?.attributes?.find(attr => attr.attribute_id?.value === att.attribute_id);
                
                // getAttributeConfig trả về attribute_value là array các object với structure:
                // { attribute_value_id, attribute_value, attribute_id }
                return {
                    attribute_id: { id: att.attribute_id, value: att.attribute_id, label: att.attribute },
                    attribute_value: att.attribute_value?.map((value) => {
                        // Kiểm tra xem value này có được chọn trong dataClone không
                        const isSelected = existingAttr?.attribute_value?.some(v => v.attribute_value_id === value.attribute_value_id && v.select);
                        return {
                            attribute_id: value.attribute_id,
                            attribute_value_id: value.attribute_value_id,
                            attribute_value: value.attribute_value,
                            code: value.code || '',
                            select: isSelected || false
                        };
                    }) || [],
                    isFund: !att?.is_required,
                };
            }) : [];
            setListAttribute(convertAttr);
        }
    }, [statusConfig.isGetAttributeConfig, dataAttributeConfig, dataClone, typeId, categoryId]);

    useEffect(() => { // get data clone
        const {isCloneWork} = statusWork;
        if (isCloneWork) {
            if ((dataCloneWork?.service_id)) {
                // handleGetThemeList(dataCloneWork?.service_id)
                setServiceId(dataCloneWork?.service_id)
                setCheckedAssignWork(!_.isEmpty(String(dataCloneWork?.project_id)));
                setCategoryId(dataCloneWork?.category_id);
                setTypeIdId(dataCloneWork?.type_id);
                setParentId(Number(requestId?.id));
                setRequireUnitCode(dataCloneWork?.unit_code_id ? true : false)
                setPartnerDepartment(dataCloneWork.partner_department_id);
                setDataClone({
                    ...dataItem,
                    ...convertData(dataCloneWork)
                });
                
                // Gọi API getDeadline để lấy sla_normal và performance_standard
                let arrAttrValue = [];
                if (dataCloneWork?.list_attribute_id?.length > 0) {
                    for(var i=0; i < dataCloneWork.list_attribute_id.length; i++) {
                        const selectedValue = dataCloneWork.list_attribute_id[i]?.attribute_value?.find(val => val?.select);
                        if (selectedValue) {
                            arrAttrValue.push(selectedValue.id);
                        }
                    }
                }
                
                getDeadLine({
                    urgency: dataCloneWork.default_urgency, 
                    assignDepartmentId: dataCloneWork.assign_department_id,
                    category_id: dataCloneWork.category_id,
                    type_id: dataCloneWork.type_id,
                    attribute_ids: dataCloneWork.list_attribute_id?.map(attr => attr.id) || [],
                    attribute_value_ids: arrAttrValue
                });
                getInfoSLA(dataCloneWork?.type_id, dataCloneWork?.category_id);
                
                // Gọi API lấy attributes khi có đủ thông tin
                // Reset status và dataAttributeConfig trước khi gọi API để tránh dùng data cũ
                getConfigInfoActionCreators.resetConfig();
                // Reset listAttribute để tránh hiển thị data cũ
                setListAttribute([]);
                
                // Sử dụng setTimeout để đảm bảo resetConfig đã hoàn thành trước khi gọi API
                setTimeout(() => {
                    if (dataCloneWork?.type_id && dataCloneWork?.category_id) {
                        if (dataCloneWork.partner_department_id) {
                            // Nếu có partner_department_id, gọi getAttributeConfig
                            getConfigInfoActionCreators.getAttributeConfig({
                                login: userInfoAruze?.login,
                                request_type: typeMenu,
                                config_type: 'attribute',
                                type_id: Number(dataCloneWork.type_id),
                                department_id: Number(dataCloneWork.partner_department_id)
                            });
                        } else {
                            // Nếu không có partner_department_id, gọi getListAttributes
                            getListAttributes({ 
                                category_id: Number(dataCloneWork.category_id), 
                                type_id: Number(dataCloneWork.type_id) 
                            });
                        }
                    }
                }, 0);
                
                workActionCreators.resetWork();
            }
        }
    }, [statusWork]);


    useEffect(()=>{
        const {isCreateTask} = statusTask;
        if (!_.isEmpty(errorCreateTask) && !isCreateTask) {
            setIsLoading(false)
        }
        if(isCreateTask) {
            setCreateSuccess(true);
            if (isSaveTemplate) {
                actionSaveTemplate({
                    login:userInfoAruze.login,
                    params:{
                      request_id:+dataCreateTask.request_id,
                      name:label,
                    }          
                  })
            }
            if (fileUpload && fileUpload.length > 0) {
                const transactionObjId = dataCreateTask.request_id;
                const emailLogin = userInfoAruze?.login;
                const formDataUploadFile = new FormData();
                formDataUploadFile.append('request_id', transactionObjId);
                formDataUploadFile.append('login', emailLogin);
                formDataUploadFile.append('request_action', 'original');
                for (let i = 0; i < fileUpload.length; i++) {
                    formDataUploadFile.append('file', fileUpload[i]);
                }
                setTimeout(() => {
                    UploadFileActionCreators.upLoadFile(formDataUploadFile);
                    // Reset task status trước khi redirect
                    taskActionCreators.resetTask();
                    // Check backUrl để quay lại màn trước, nếu không có thì sang detail
                    const backUrl = location?.state?.backUrl;
                    if (backUrl && typeof backUrl === 'string' && backUrl.includes('create-plan-config')) {
                        // Tách pathname và search từ backUrl
                        const urlParts = backUrl.split('?');
                        const pathname = urlParts[0];
                        const search = urlParts[1] ? `?${urlParts[1]}` : '';
                        
                        // Quay lại màn DeclarePlan với state (componentType, pageRoot, planId)
                        history.replace({
                            pathname,
                            search,
                            state: {
                                componentType: location?.state?.componentType,
                                pageRoot: location?.state?.pageRoot,
                                planId: location?.state?.planId,
                            }
                        });
                    } else if (backUrl && typeof backUrl === 'string' && backUrl.includes('create-request-assign')) {
                        history.push({
                            pathname: `${PATH_ROUTE.createRequestAssign}/${requestAssignState.id}`,
                            search: '?mode=edit',
                            state: requestAssignState,
                        });
                    } else {
                        // Default: Sang detail
                        history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestId.id}`});
                    }
                    setIsLoading(false)
                }, 3000);

            }else {
                setTimeout(() => {
                    setIsLoading(false)
                    // Reset task status trước khi redirect
                    taskActionCreators.resetTask();
                    // Check backUrl để quay lại màn trước, nếu không có thì sang detail
                    const backUrl = location?.state?.backUrl;
                    if (backUrl && typeof backUrl === 'string' && backUrl.includes('create-plan-config')) {
                        // Tách pathname và search từ backUrl
                        const urlParts = backUrl.split('?');
                        const pathname = urlParts[0];
                        const search = urlParts[1] ? `?${urlParts[1]}` : '';
                        
                        // Quay lại màn DeclarePlan với state (componentType, pageRoot, planId)
                        history.replace({
                            pathname,
                            search,
                            state: {
                                componentType: location?.state?.componentType,
                                pageRoot: location?.state?.pageRoot,
                                planId: location?.state?.planId,
                            }
                        });
                    } else if (backUrl && typeof backUrl === 'string' && backUrl.includes('create-request-assign')) {
                        history.push({
                            pathname: `${PATH_ROUTE.createRequestAssign}/${requestAssignState.id}`,
                            search: '?mode=edit',
                            state: requestAssignState,
                        });
                    } else {
                        // Default: Sang detail
                        history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${requestId.id}`});
                    }
                }, 2000);
            }
        }
    },[statusTask]);


    const handleDateCreate = (date) => {
        setCurrentDateCreate(date)
        getDeadLine(
            {
                urgency: urgency,
                assignDepartmentId: assignDepartmentId,
                attribute_ids: attrId,
                attribute_value_ids: attrValueId,
                date_created: formatDateTimeToUTC(date), // date line 'YYYY-MM-DD HH:mm:ss'
            });
    };

    return(
        <CreateSubRequestComponent 
            onClickSave={onClickSave}
            // data
            typeMenu={typeMenu}
            open={open}
            dataItem={dataItem}
            createSuccess={createSuccess}
            handleDateCreate={handleDateCreate}
            dataListTask={dataListTask}
            handleClose={handleClose}
            handleClickOpen={handleClickOpen}
            listService={listService} // nhom chuc nang
            handleChangeService={handleChangeService}
            listTheme={listTheme} //chu de
            handleChangeTheme ={handleChangeTheme}
            listCategory={listCategory} // loai cong viec
            handleChangeCategory={handleChangeCategory}
            handleChangeAssignWork={handleChangeAssignWork}
            listAssignDepartment={listAssignDepartment} // don vi thuc hien
            handleChangeAssignDepartment={handleChangeAssignDepartment}
            checkedAssignWork={checkedAssignWork}
            listUserAssign={listUserAssign} // nguoi thuc hien
            listUrgencyConfig={listUrgencyConfig} // muc do uu tien
            listImpactConfig={listImpactConfig} // muc do quan trong
            handleChangeFile={handleChangeFile}
            listProject={listProject} // Du an
            handleChangeProject={handleChangeProject}
            handleChangePartnerDepartment={handleChangePartnerDepartment}
            listUserDepartment={listUserDepartment} // nguoi chu tri
            handleChangeUrgency={handleChangeUrgency}
            dataListReason={dataListReason} // li do ghi khan
            isEmergency={isEmergency}
            listDepartment={listDepartment}
            dataUserAssign={dataUserAssign} // nguoi chu tri
            listDepartmentByServiceId={listDepartmentByServiceId}
            dataClone={dataClone}
            handleCloneWork={handleCloneWork}
            isLoading={isLoading}
            listAttribute={listAttribute}
            handleChangeAttribute={handleChangeAttribute}

            handleUnitCode={handleUnitCode}
            requireUnitCode={requireUnitCode}
            dataListUnitCode={dataListUnitCode}
            handleFindUnitCode={_.debounce(handleFindUnitCode, 700)}
            fileUpload={fileUpload}
            setCheckProcessWorkFlow={setCheckProcessWorkFlow}
            visibleDialog={visibleDialog}
            typeDialog={typeDialog}
            closeDialog={closeDialog}
            dataViewProcessFlow={dataViewProcessFlow}
            shouldUpdateDepartment={shouldUpdateDepartment}
            setShouldUpdateDepartment={setShouldUpdateDepartment}
            handleGetDeadLine={handleGetDeadLine}
            categoryId={categoryId}
        />        
    );
}
const mapStateToProps = (state) => ({
    dataListTask: state.task.infoLogin,
});
const mapDispatchToProps = (dispatch) => ({
    getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
    themeActionCreators: bindActionCreators(themeAction, dispatch),
    categoryActionCreators : bindActionCreators(categoryAction, dispatch),
    departmentActionCreators : bindActionCreators(departmentAction, dispatch),
    userActionCreators : bindActionCreators(userAction, dispatch),
    workActionCreators : bindActionCreators(workAction, dispatch),
    UploadFileActionCreators : bindActionCreators(uploadFileAction, dispatch),
    taskActionCreators: bindActionCreators(taskActions, dispatch),
    projectActionCreators : bindActionCreators(projectAction, dispatch),
    reasonActionCreators : bindActionCreators(reasonAction, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions,dispatch),
    unitCodeActionCreators: bindActionCreators(unitCodeAction, dispatch),
    commonActionCreators:bindActionCreators(commonActions, dispatch),

});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(
    withRouter,
    withConnect,
)(CreateSubRequest);
