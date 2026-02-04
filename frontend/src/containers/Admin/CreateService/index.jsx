import * as React from 'react';
import NewServiceComponent from '@components/Admin/CreateNewService';
import { useState, useEffect } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import { bindActionCreators, compose } from 'redux';
import { withRouter } from 'react-router';
import * as getConfigInfoAction from '@actions/config';
import * as themeAction from '@actions/theme';
import * as categoryAction from '@actions/category';
import * as departmentAction from '@actions/department';
import * as userAction from '@actions/user';
import * as workAction from '@actions/work';
import * as uploadFileAction from '@actions/uploadFile';
import * as taskActions from '@actions/task';
import * as unitCodeAction from '@actions/unitCode';
import { getUserInfoAruze } from '@commons/storage';
import { useForm } from 'react-hook-form';
import * as moment from 'moment';
import * as personnelActions from '@actions/personnel';
import { convertData } from './convertData';
import { setTemplate } from '@commons/storage';
import {
    actionSaveTemplate,
    convertTimeStampLocalToUTC,
    formatDateTimeToUTC,
} from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as getListRequestAction from '@actions/configurationTopic';
import * as commonActions from '@actions/common';
import { LoadingHelper } from '@helpers/';
import { useHistory, useLocation } from 'react-router';
import { SIDEBAR_TYPE, PAGE_ROOT, COMPONENT_TYPE } from '@components/PlanManagement/constant';
import { toastFail } from '@commons/utils';

function CreateService(props) {
    const {
        getConfigInfoActionCreators,
        themeActionCreators,
        categoryActionCreators,
        departmentActionCreators,
        personnelActionsCreators,
        unitCodeActionCreators,
        userActionCreators,
        workActionCreators,
        UploadFileActionCreators,
        taskActionCreators,
        topicActionsCreators,
        commonActionCreators,
    } = props;
    const history = useHistory();
    const dispatch = useDispatch();

    const [open, setOpen] = React.useState(false);
    const [dataSubTask, setDataSubTask] = React.useState([]);
    const [serviceId, setServiceId] = useState(null);
    const [urgency, setUrgency] = useState(null);
    const [categoryId, setCategoryId] = useState(null);
    const [assignDepartmentId, setAssignDepartment] = useState(null);
    const [typeId, setTypeIdId] = useState(null);
    const [fileUpload, setFileUpload] = useState([]);
    const [createSuccess, setCreateSuccess] = useState(false);
    const userInfoAruze = getUserInfoAruze();
    const [listAttribute, setListAttribute] = React.useState([]);
    const [dataClone, setDataClone] = useState(null);
    const [attrId, setAttrId] = React.useState([]);
    const [attrValueId, setAttrValueId] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(false);
    const [requireUnitCode, setRequireUnitCode] = useState(false);
    const [currentUnitCode, setCurrentUnitCode] = useState(false);
    const [serviceChangeServiceID, setServiceChangeServiceID] = useState('');
    const currentUser = getUserInfoAruze()?.login;
    const dataItem = {
        assign_department_id: null,
        category_id: null,
        service_id: null,
        type_id: null,
        user_id: null,
        name_request: '',
        date_assigned: '',
        type: 'service_desk',
        allow_level_pass: false,
        author_department_id: false,
        budget_lines: [],
        chanel_ids: [],
        created_by_id: 2,
        date_created: '',
        deliverables_line: [],
        fund_type: false,
        list_attribute_id: [],
        list_attribute_value_id: [],
        note: false,
        partner_department_id: false,
        personal_responsible_id: false,
        project_id: false,
        reason_id: false,
        request_text: '',
        s_user_id: false,
        short_name: false,
        valid_date: false,
        default_impact: {
            id: 1,
            value: '1',
            label: 'Thông thường',
        }, // muc do quan trong
        default_urgency: {
            id: 1,
            value: '1',
            label: 'Bình thường',
        },
        security_level: false,
        is_request_budget: false,
        unit_code_id: false,
        isProject: false,
    };
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const [label, setLabel] = React.useState('');
    const [requestId, setRequestId] = React.useState(null);
    
    const location = useLocation();
    const { state } = location;
    const idPlanConfig = new URLSearchParams(location.search).get('idPlanConfig') || state?.planId;
    const targetId = new URLSearchParams(location.search).get('targetId'); // Lấy targetId từ URL query params
    const taskId = new URLSearchParams(location.search).get('taskId');
    const requestAssignState = useSelector((state) => state.requestAssign?.requestAssignState);

    const onClickSave = (event) => {
        // todo
        let arrAttrValue = [];
        let arrAttr = [];

        setIsSaveTemplate(event?.isSaveTemplate);
        if (event?.isSaveTemplate) {
            if (!event?.name_clone || event?.name_clone.trim() === '') {
                return toastFail('Chưa nhập tên biểu mẫu');
            }
        }
        setIsLoading(true);

        setLabel(event?.name_clone);
        const paramCreate = {
            ...dataItem,
            assign_department_id: Number(event.assign_department_id?.value),
            category_id: Number(event.category_id.value),
            default_impact: event.default_impact.value ? event.default_impact.value : '1',
            default_urgency: event.default_urgency.value ? event.default_urgency.value : '1',
            service_id: Number(event.service_id.value),
            type_id: Number(event.type_id.value),
            user_id: Number(event?.user_id?.value),
            name_request: event.name_request, // tieu de
            expect_work_result: event?.expect_work_result, // ket qua can dat duoc
            request_text: event.request_text, // mo ta cong viec
            date_assigned: convertTimeStampLocalToUTC(
                moment(event.date_assigned, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss'),
                'YYYY-MM-DD HH:mm:ss'
            ), // date line 'YYYY-MM-DD HH:mm:ss'
            deadline_date: convertTimeStampLocalToUTC(
                moment(event.date_assigned, 'DD-MM-YYYY HH:mm:ss').format('YYYY-MM-DD HH:mm:ss'),
                'YYYY-MM-DD HH:mm:ss'
            ), // date line 'YYYY-MM-DD HH:mm:ss'
            created_by_id: userInfoAruze.uid,
            date_created: convertTimeStampLocalToUTC(
                moment().format('YYYY-MM-DD HH:mm:ss'),
                'YYYY-MM-DD HH:mm:ss'
            ),
            author_department_id: userInfoAruze?.department_id,
            unit_code_id: requireUnitCode ? Number(params.unit_code_id?.value) : false, // mã đơn vị cơ sở
            list_attribute_id: _.isEmpty(event.attributes)
                ? []
                : event.attributes.map((attr) => {
                      arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                      return arrAttr;
                  }),
            list_attribute_value_id: _.isEmpty(event.attributes)
                ? []
                : event?.attributes.forEach((attr) => {
                      if (attr.attribute_value_id?.value) {
                          arrAttrValue = arrAttrValue.concat(attr.attribute_value_id?.value);
                          return arrAttrValue;
                      }
                      return arrAttrValue;
                  }),
            project_id: +event.project_id?.id ?? undefined,
            milestone_id: event.milestone_id?.id,
            urgency_reason: event?.urgency_reason || '',
            bas_from_date: event?.bas_from_date
                ? formatDateTimeToUTC(event?.bas_from_date)
                : undefined,
            report_period_id: event.reportPeriod?.id || '',
            monthly_period_id: event.planPeriod?.id || '',
            yearly_period_id: event.yearPeriod?.id || '',
            kpi_id: event.kpi_id?.id || '',
        };

        if(event.number_of_artifacts) {
            paramCreate.number_of_artifacts = Number(event.number_of_artifacts.toString().replace(/,/g, ''));
        }

        if (event.default_impact.value === '3') {
            paramCreate.request_password = event?.password_document;
        }
        
        let callback = null;

        // Xử lý callback cho cả EDIT mode (có idPlanConfig) và CREATE mode (không có idPlanConfig)
        // Chỉ cần check pageRoot === PAGE_ROOT.PLAN, không cần check originalQueryParams
        // Vì originalQueryParams có thể là null nhưng vẫn cần redirect về DeclarePlan
        if(idPlanConfig || taskId || state?.pageRoot === PAGE_ROOT.PLAN) {
          callback = (request_id) => {
            const searchParams = new URLSearchParams();
            if (request_id) {
                searchParams.set('jobId', request_id);
            }
            // Truyền targetId vào URL nếu có (từ URL query params hoặc state)
            const targetIdToPass = targetId || state?.monthItemId;
            if (targetIdToPass) {
                searchParams.set('targetId', targetIdToPass);
            }
            
            if (idPlanConfig) {
                // Case: Có idPlanConfig → redirect đến URL có id
                history.push({
                pathname: `${PATH_ROUTE.createPlanConfig}/${idPlanConfig}`,
                search: searchParams.toString(),
                state: {
                    componentType: state.componentType,
                    pageRoot: state.pageRoot,
                    planId: idPlanConfig,
                    monthItemId: targetIdToPass || state.monthItemId,
                    typeOfSideBar: SIDEBAR_TYPE.SECOND_FLOOR,
                  },
                 });
            } else if (taskId) {
                history.push({
                    pathname: requestAssignState.mode === 'create'
                        ? `${PATH_ROUTE.createRequestAssign}`
                        : `${PATH_ROUTE.createRequestAssign}/${requestAssignState.id}`,
                    search: requestAssignState.mode === 'create' ? '?mode=create' : '?mode=edit',
                    state: requestAssignState,
                });
            } else if (state?.pageRoot === 'create-request-assign') {
                history.push({
                    pathname: requestAssignState.mode === 'create'
                        ? `${PATH_ROUTE.createRequestAssign}`
                        : `${PATH_ROUTE.createRequestAssign}/${requestAssignState.id}`,
                    search: requestAssignState.mode === 'create' ? '?mode=create' : '?mode=edit',
                    state: requestAssignState,
                });
            } else if (state?.pageRoot === PAGE_ROOT.PLAN) {
                // Case: CREATE mode (không có idPlanConfig) → redirect về URL ban đầu với query params
                const originalParams = new URLSearchParams();
                // Nếu có originalQueryParams, sử dụng nó; nếu không, tạo mới
                if (state?.originalQueryParams) {
                    Object.entries(state.originalQueryParams).forEach(([key, value]) => {
                        originalParams.set(key, value);
                    });
                }
                if (request_id) {
                    originalParams.set('jobId', request_id);
                }
                if (targetIdToPass) {
                    originalParams.set('targetId', targetIdToPass);
                }
                
                history.push({
                pathname: PATH_ROUTE.createPlanConfig,
                search: originalParams.toString(),
                state: {
                    componentType: state.componentType || COMPONENT_TYPE.CREATE,
                    pageRoot: state.pageRoot,
                    monthItemId: targetIdToPass || state.monthItemId,
                    typeOfSideBar: SIDEBAR_TYPE.SECOND_FLOOR,
                  },
                 });
            }
          };
        }

        workActionCreators.creatWork({
            login: userInfoAruze?.login,
            data: {
                ...paramCreate,
                list_attribute_id: arrAttr,
                list_attribute_value_id: arrAttrValue,
            },
            callback: callback,
        });

    };

    const getData = async () => {
        await getConfigInfoActionCreators.resetConfig();
        getConfigInfoActionCreators.getConfigInfo({
            login: userInfoAruze?.login,
            config_type: 'service',
            type_menu: 'service_desk',
            limit: 100,
            page: 1,
            check_config_request_rule: true,
        });
        departmentActionCreators.getListDepartment({
            login: userInfoAruze?.login,
            limit: 100,
            page: 1,
        });
        // unitCodeActionCreators.getListUnitCode({
        //     login:userInfoAruze?.login,
        //     limit: 10,
        //     page: 1
        // })
        // personnelActionsCreators.getListPersonnel({
        //     limit:100,
        //     page:1
        // });
    };
    const listConfig = useSelector((state) => state.config.dataConfigInfo);
    const statusConfig = useSelector((state) => state.config.status);
    const listService = listConfig?.list_service || [];
    const listTheme = useSelector((state) => state.theme.dataListTheme);
    const listAssignDepartment = useSelector((state) => state.department.dataAssignDepartmentInfo);
    const listDepartmentByServiceId =
        useSelector((state) => state.department.dataListDepartmentByServiceId) || [];
    const listUserAssign = useSelector((state) => state.user.dataAssignUser);
    const listUrgencyConfig = useSelector((state) => state.config.dataUrgencyConfig);
    const listImpactConfig = useSelector((state) => state.config.dataImpactConfig);
    const statusWork = useSelector((state) => state.work.status);
    const dataCreateWork = useSelector((state) => state.work.dataCreateWork);
    const dataListTask = useSelector((state) => state.task.dataListTask);
    const statusUpload = useSelector((state) => state.uploadFile.status);
    // const listNewAttribute = useSelector(state => state.config.dataAttributeConfig) || [];
    const dataUserAssign = useSelector((state) => state.department.dataUserAssign);
    const listDepartment = useSelector((state) => state.department.dataListDepartment);
    const listPersonnel = useSelector((state) => state.personnel.dataListPersonnel);
    const dataCloneWork = useSelector((state) => state?.work?.dataCloneWork);
    const errorWork = useSelector((state) => state.work.errors);
    const dataListUnitCode = useSelector((state) => state.unitCode.dataListUnitCode) || [];
    const listNewAttribute = useSelector((state) => state.configTopic.listAttributes) || [];
    const statusConfigGruation = useSelector((state) => state.configTopic.status);
    useEffect(() => {
        categoryActionCreators.resetCategory();
        handleRefreshData();
    }, []);

    useEffect(() => {
        if (taskId) {
            setDataClone(null);
            handleCloneWork({ id: taskId });
        }
    }, [taskId]);

    const handleRefreshData = () => {
        const { resetWork, actionResetContentProfile } = workActionCreators;
        const { resetListAttributes } = topicActionsCreators;
        const { actionResetDefaultImpactUrgency, actionResetDeadline } =
            getConfigInfoActionCreators;
        const { resetAssignUser } = userActionCreators;
        const { resetUserDepartment } = departmentActionCreators;
        const { actionResetAssignUser } = personnelActionsCreators;
        actionResetDefaultImpactUrgency();
        actionResetContentProfile();
        resetAssignUser();
        resetListAttributes();
        resetUserDepartment();
        resetWork(); // Reset statusWork để tránh trigger useEffect clone
        categoryActionCreators.resetCategory();
        actionResetDeadline();
        actionResetAssignUser();
        dispatch(themeAction.resetThemeGroupBy());
        // Reset local states để tránh hiển thị data từ lần trước
        setListAttribute([]);
        setCategoryId(null);
        setTypeIdId(null);
        setServiceId(null);
    };

    //
    const handleChangeService = (event) => {
        getConfigInfoActionCreators.resetConfig();
        categoryActionCreators.resetCategory();
        departmentActionCreators.resetAssignDepartment();
        userActionCreators.resetAssignUser();
        const serviceId = event?.value;
        setServiceId(serviceId);
        setDataSubTask([]);
        setListAttribute([]);
        setTypeIdId(null);
        setServiceChangeServiceID(serviceId);
        // themeActionCreators.getListThemeGroupBy({
        //     login:userInfoAruze?.login,
        //     service_ids: [Number(serviceId)],
        //     type_menu: 'service_desk',
        //     limit: 100,
        //     page: 1
        // });
        // departmentActionCreators.getListDepartmentByServiceId({
        //     login: userInfoAruze?.login,
        //     filter_domain_service:Number(serviceId),
        //     limit: 100,
        //     page: 1
        // });
    };
    const handleChangeTheme = (event) => {
        setDataSubTask([]);
        setListAttribute([]);
        setCategoryId(null);
        departmentActionCreators.resetAssignDepartment();
        userActionCreators.resetAssignUser();
        setTypeIdId(event?.value);
    };

    useEffect(() => {
        if (typeId) {
            categoryActionCreators.getListCategory(
                {
                    login: userInfoAruze?.login,
                    type_id: Number(typeId),
                    type_menu: 'service_desk',
                    limit: 100,
                    page: 1,
                    check_config_request_rule: true,
                });
        }
    }, [typeId]);

    const listCategoryFromStore = useSelector((state) => state.category.dataListCategory);
    const listCategory = typeId ? listCategoryFromStore : [];

    const handleChangeAssignDepartment = (event, userValue) => {
        const assignDepartmentValue = event?.value;
        setAssignDepartment(assignDepartmentValue);
        const defaultUrgency = '1';
        handleGetDeadLine(defaultUrgency, null, assignDepartmentValue);
        // userActionCreators.getAssignUser(
        //     {login: userInfoAruze?.login,
        //         assign_department_id: Number(assignDepartmentValue),
        //         project_management_id: false,
        //         limit: 100,
        //         page: 1}
        // );
        // if (assignDepartmentValue && !userValue && categoryId) {
        //     personnelActionsCreators.getDefaultAssignUser({
        //         login: userInfoAruze?.login,
        //         request_type: 'service_desk',
        //         category_id: categoryId ? Number(categoryId) : false,
        //         type_id: typeId ? Number(typeId) : false,
        //         department_id: Number(assignDepartmentValue),
        //         attribute_value_ids: attrValueId,
        //         attribute_ids: attrId,
        //         unit_code_id: requireUnitCode ? currentUnitCode : false,
        //     });
        // }

        getDeadLine({
            urgency: urgency ? urgency : '1',
            assignDepartmentId: assignDepartmentValue,
            attribute_ids: attrId,
            attribute_value_ids: attrValueId,
        });
    };
    const handleChangeCategory = (event) => {
        setListAttribute([]);
        setDataSubTask([]);
        setCategoryId(event?.value);
        userActionCreators.resetAssignUser();
        const categoryId = event?.value;
        departmentActionCreators.getAssignDepartmentInfo({
            login: userInfoAruze?.login,
            request_type: 'service_desk',
            parent_id: false,
            category_id: Number(categoryId),
            type_id: Number(typeId),
            attribute_ids: [],
            attribute_value_ids: [],
            unit_code_id: currentUnitCode,
        });
        if (event?.value) {
            getListAttributes({ category_id: Number(event?.value), type_id: Number(typeId) });
        }
    };
    const handleChangeFile = (listFile) => {
        setFileUpload(listFile);
    };

    const handleGetSubTask = async (dataCMS) => {
        let arrAttr = [];
        let arrAttrValue = [];
        const paramsListSubTask = await {
            type_id: Number(dataCMS.type_id.value), // chu de
            category_id: Number(dataCMS.category_id?.value), // loai cong viec
            default_urgency: dataCMS.default_urgency.value, // muc do uu tien
            assign_department: dataCMS?.assign_department_id?.value,
            // date_created: formatDateTimeToUTC(dataCMS.date_created), // date line 'YYYY-MM-DD HH:mm:ss'
            type: 'service_desk',
            list_attribute_id: _.isEmpty(dataCMS.attributes)
                ? []
                : dataCMS.attributes.map((attr) => {
                      arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                      return arrAttr;
                  }),
            attribute_value_ids: _.isEmpty(dataCMS.attributes)
                ? []
                : dataCMS?.attributes.forEach((attr) => {
                      if (attr.attribute_value_id?.value) {
                          arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                          return arrAttrValue;
                      }
                      return arrAttrValue;
                  }),
            unit_code_id: _.isEmpty(dataCMS?.unit_code_id)
                ? false
                : Number(dataCMS?.unit_code_id?.value),
        };
        await getSubTask({
            type_id: paramsListSubTask.type_id,
            category_id: paramsListSubTask.category_id,
            attribute_ids: arrAttr,
            // date_created: paramsListSubTask.date_created,
            attribute_value_ids: arrAttrValue,
            default_urgency: paramsListSubTask.default_urgency,
            assign_department: paramsListSubTask?.assign_department,
            unitCode: requireUnitCode ? paramsListSubTask.unit_code_id : false,
        });
    };

    const getSubTask = (paramsSubTask) => {
        // taskActionCreators.getListTask({
        //     login: userInfoAruze?.login,
        //     type: 'service_desk',
        //     project_management_id: false,
        //     assign_department: assignDepartmentId ? Number(assignDepartmentId) : false,
        //     type_id: typeId ? parseInt(typeId) : false,
        //     category_id: categoryId ? parseInt(categoryId) : false,
        //     default_urgency: urgency || '1',
        //     attribute_value_ids: paramsSubTask?.attribute_value_ids || [],
        //     attribute_ids: paramsSubTask?.attribute_ids || [],
        //     unit_code_id: paramsSubTask.unitCode
        // });
    };

    const getDeadLine = (params) => {
        if (params.urgency && params.assignDepartmentId) {
            getConfigInfoActionCreators.getDeadline({
                login: userInfoAruze?.login,
                type_id: params?.type_id ? Number(params.type_id) : Number(typeId),
                category_id: params?.category_id ? Number(params.category_id) : Number(categoryId),
                default_urgency: params.urgency,
                assign_department: Number(params.assignDepartmentId),
                attribute_ids: params?.attribute_ids || [],
                attribute_value_ids: params?.attribute_value_ids || [],
                request_type: 'service_desk',
                partner_department_id: params?.partner_department_id
                    ? params?.partner_department_id
                    : false,
                project_management_id: false,
                parent_id: false,
                parent_stage_id: false,
            });
        }
    };
    // useEffect(()=>{
    //     const {isUploadFile} = statusUpload;
    //     const {isCreateWork} = statusWork;
    //     if (isCreateWork) {
    //         setIsLoading(false);
    //     }
    // },[statusUpload, statusWork]);
    const handleClickOpen = (data) => {
        // taskActionCreators.getListTask({
        //     login: userInfoAruze?.login,
        //     type_id: Number(typeId),
        //     attribute_value_ids: [],
        //     default_urgency: urgency,
        //     category_id: Number(categoryId),
        //     attribute_ids: [],
        //     project_id: false,
        //     assign_department: Number(assignDepartmentId) ,
        //     partner_department_id:false,
        //     type: 'service_desk'
        // });
        // if(urgency){}
        handleGetSubTask(data);
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
    };
    const handleChangeUrgency = (event) => {
        setUrgency(event);
        handleGetDeadLine(event);
    };
    const handleGetDeadLine = (urgency, category, assignId) => {
        const payload = {
            category_id: category ? category : categoryId ? categoryId : null,
            urgency: urgency ? String(urgency) : '',
            assignDepartmentId: assignId
                ? assignId
                : assignDepartmentId
                ? assignDepartmentId
                : false,
            attribute_ids: attrId,
            attribute_value_ids: attrValueId,
        };

        getDeadLine(payload);
    };
    const handleCloneWork = async (event) => {
        const request_id = event?.id;
        const { cloneWork } = workActionCreators;
        getWorkDetail(+request_id);
        cloneWork({ request_id });
        return true;
    };

    const handleChangeAttribute = (attributes) => {
        let arrAttrValue = [];
        let arrAttr = [];
        const list_attribute_id = _.isEmpty(attributes)
            ? []
            : attributes.map((attr) => {
                  arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                  return arrAttr;
              });
        const list_attribute_value_id = _.isEmpty(attributes)
            ? []
            : attributes.forEach((attr) => {
                  if (attr.attribute_value_id?.value) {
                      arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                      return arrAttrValue;
                  }
                  return arrAttrValue;
              });
        setAttrId(arrAttr);
        setAttrValueId(arrAttrValue);
        if (assignDepartmentId && urgency) {
            getDeadLine({
                urgency: urgency,
                assignDepartmentId: assignDepartmentId,
                attribute_ids: arrAttr,
                attribute_value_ids: arrAttrValue,
            });
        }
        departmentActionCreators.getAssignDepartmentInfo({
            login: userInfoAruze?.login,
            request_type: 'service_desk',
            parent_id: false,
            category_id: Number(categoryId),
            type_id: Number(typeId),
            attribute_ids: arrAttr,
            attribute_value_ids: arrAttrValue,
        });
    };

    const convertAttr = (dataAttr) => {
        let convertAttr = [];
        dataAttr.map((attr) => {
            const convertNewAttr = {
                attribute_id: {
                    id: attr.attribute_id,
                    value: attr.attribute_id,
                    label: attr.attribute,
                },
                attribute_value: _.isEmpty(attr?.attribute_value)
                    ? []
                    : attr.attribute_value.map((attrValue) => {
                          const newAttr = {
                              attribute_value_id: attrValue.attribute_value_id,
                              attribute_value: attrValue.attribute_value,
                              attribute_id: attr.attribute_id,
                          };
                          return newAttr;
                      }),
            };
            convertAttr = convertAttr.concat(convertNewAttr);
            return convertAttr;
        });
        return convertAttr;
    };

    const handleFindUnitCode = (data) => {
        // unitCodeActionCreators.getListUnitCode({
        //     login:userInfoAruze?.login,
        //     limit: 10,
        //     key_work: data,
        //     page: 1
        // })
    };
    const handleUnitCode = (unitCode) => {
        const codeValue = _.isInteger(unitCode?.value) ? unitCode?.value : false;
        setCurrentUnitCode(codeValue);
        setRequireUnitCode(!requireUnitCode);
        departmentActionCreators.getAssignDepartmentInfo({
            login: userInfoAruze?.login,
            request_type: 'service_desk',
            category_id: Number(categoryId),
            type_id: Number(typeId),
            attribute_value_ids: attrId,
            attribute_ids: attrValueId,
            unit_code_id: currentUnitCode,
        });
    };

    const convertListSubTask = _.chain(dataListTask)
        .groupBy('state')
        .map((value, key) => ({ state: key, groupState: value }))
        .value();

    useEffect(() => {
        getData();
    }, []);

    useEffect(() => {
        if (!_.isEmpty(convertListSubTask) && typeId && categoryId) {
            setDataSubTask(convertListSubTask);
        }
    }, [dataListTask]);

    useEffect(() => {
        // get data clone TODO
        const { isCloneWork } = statusWork;
        // Chỉ xử lý clone khi isCloneWork = true VÀ có data thực sự từ API
        if (isCloneWork && dataCloneWork && dataCloneWork.category_id) {
            setCategoryId(dataCloneWork?.category_id);
            setTypeIdId(dataCloneWork?.type_id);
            setAssignDepartment(dataCloneWork?.assign_department_id || false);
            setUrgency(dataCloneWork.default_urgency);
            setAttrId(dataCloneWork.list_attribute_id || []);
            
            // Extract attribute_value_ids từ list_attribute_id và attribute_value
            // Vì list_attribute_value_id từ API có thể không có data hoặc có cấu trúc khác
            let extractedAttrValueIds = [];
            if (dataCloneWork?.list_attribute_id && Array.isArray(dataCloneWork.list_attribute_id)) {
                dataCloneWork.list_attribute_id.forEach((attr) => {
                    if (attr?.attribute_value && Array.isArray(attr.attribute_value)) {
                        attr.attribute_value.forEach((attrValue) => {
                            // Lấy các attribute_value được chọn (select = true) hoặc tất cả nếu không có select
                            if (attrValue?.select === true || (attrValue?.select === undefined && attrValue?.id)) {
                                if (attrValue?.id) {
                                    extractedAttrValueIds.push(attrValue.id);
                                }
                            }
                        });
                    }
                });
            }
            
            // Ưu tiên dùng list_attribute_value_id từ API nếu có, nếu không thì dùng extracted
            const finalAttrValueIds = dataCloneWork?.list_attribute_value_id && 
                Array.isArray(dataCloneWork.list_attribute_value_id) && 
                dataCloneWork.list_attribute_value_id.length > 0
                ? dataCloneWork.list_attribute_value_id
                : extractedAttrValueIds;
            
            setAttrValueId(finalAttrValueIds);
            setRequireUnitCode(dataCloneWork?.unit_code_id ? true : false);
            setDataClone({
                ...dataItem,
                ...convertData(dataCloneWork),
            });
            
            // Convert attribute_value_ids sang mảng ID nếu là mảng object
            const attributeValueIdsForDeadline = Array.isArray(finalAttrValueIds) && finalAttrValueIds.length > 0
                ? (typeof finalAttrValueIds[0] === 'object' && finalAttrValueIds[0]?.id
                    ? finalAttrValueIds.map(item => item.id)
                    : finalAttrValueIds)
                : [];
            
            getDeadLine({
                urgency: dataCloneWork.default_urgency,
                assignDepartmentId: dataCloneWork.assign_department_id,
                attribute_ids: dataCloneWork.list_attribute_id.map(ele => ele.id),
                attribute_value_ids: attributeValueIdsForDeadline,
                category_id: dataCloneWork.category_id,
                type_id: dataCloneWork.type_id,
                partner_department_id: dataCloneWork.partner_department_id,
            });
            // workActionCreators.resetWork();
        }
    }, [statusWork]);

    const getListAttributes = (data) => {
        const { getAllListAttributes } = topicActionsCreators;

        const payload = {
            login: userInfoAruze?.login,
            type: 'service_desk',
            page: 1,
            limit: 100,
            ...data,
        };
        getAllListAttributes(payload);
    };

    useEffect(() => {
        // Chỉ set listAttribute khi:
        // 1. API đã được gọi thành công (isGetListAttribute = true)
        // 2. Có data từ API (listNewAttribute có attribute)
        // 3. Đã chọn category hoặc type (để tránh load từ lần trước khi mới vào màn hình)
        if (statusConfigGruation.isGetListAttribute && 
            listNewAttribute?.attribute?.length > 0 &&
            (categoryId || typeId)) {
            const convertAttr =
                Array.isArray(listNewAttribute.attribute) && listNewAttribute.attribute.length > 0
                    ? listNewAttribute.attribute.map((att) => {
                          return {
                              attribute_id: {
                                  id: att.attribute_id,
                                  value: att.attribute_id,
                                  label: att.attribute,
                              },
                              attribute_value: att.value_ids?.map((value) => {
                                  return {
                                      attribute_id: value.id,
                                      attribute_value_id: value.id,
                                      attribute_value: value.name,
                                      code: value.code,
                                  };
                              }),
                              isFund: !att?.is_required,
                          };
                      })
                    : [];
            setListAttribute(convertAttr);
        }
    }, [statusConfigGruation.isGetListAttribute, categoryId, typeId]);

    useEffect(() => {
        const { isCreateWork } = statusWork;
        if (errorWork && !isCreateWork) {
            setIsLoading(false);
        }
        if (isCreateWork) {
            setCreateSuccess(true);
            if (isSaveTemplate) {
                actionSaveTemplate({
                    login: userInfoAruze.login,
                    params: {
                        request_id: +dataCreateWork.request_id,
                        name: label,
                    },
                });
            }
            if (fileUpload && fileUpload.length > 0) {
                setRequestId(dataCreateWork.request_id);
                const transactionObjId = dataCreateWork.request_id;
                const emailLogin = userInfoAruze?.login;
                const formDataUploadFile = new FormData();
                formDataUploadFile.append('request_id', transactionObjId);
                formDataUploadFile.append('login', emailLogin);
                formDataUploadFile.append('request_action', 'original');
                for (let i = 0; i < fileUpload.length; i++) {
                    formDataUploadFile.append('file', fileUpload[i]);
                }
                UploadFileActionCreators.upLoadFile(formDataUploadFile);
                setFileUpload([]);
            } else {
                // Chỉ redirect đến detail screen nếu KHÔNG có callback (tức là không phải từ DeclarePlan)
                // Callback sẽ được gọi từ saga và tự redirect về DeclarePlan
                const hasCallback = idPlanConfig || taskId || state?.pageRoot === PAGE_ROOT.PLAN;
                if (!hasCallback) {
                    setIsLoading(false);
                    handleChangeRouter(dataCreateWork.request_id);
                } else {
                    // Có callback, chỉ set loading false, callback sẽ tự redirect
                    setIsLoading(false);
                }
            }

            handleRefreshData();
        }
    }, [statusWork, idPlanConfig, state?.pageRoot]);

    const handleChangeRouter = (request_id) => {
        history.push(`${PATH_ROUTE.detailRequestNew}/${request_id}`);
    };

    const statusUploadFile = useSelector((state) => state?.uploadFile?.status);

    useEffect(() => {
        const isUploadFileSuccess = statusUploadFile?.isUploadFile;
        if (isUploadFileSuccess) {
            handleChangeRouter(requestId);
            setIsLoading(false);
        }
    }, [statusUploadFile]);

    useEffect(() => {
        handleRefreshListAttribute();
    }, []);

    const handleRefreshListAttribute = () => {
        const { resetListAllAttribute } = topicActionsCreators;
        resetListAllAttribute();
        setListAttribute([]);
    };

    const getWorkDetail = (request_id) => {
        const { workDetailContent, getWorkDetail, getWorkDetailV2, getDetailApprovedInfo } =
            workActionCreators;
        workDetailContent({ request_id });
        getWorkDetail({ request_id, type_api: 'web' });
        getDetailApprovedInfo({ request_id });
        getWorkDetailV2({
            login: currentUser,
            id: +request_id,
            org_level: 4, // level phòng ban để group
        });
    };

    useEffect(() => {
        handleGetDefaultUrgencyImpact(+typeId);
    }, [typeId]);

    const handleGetDefaultUrgencyImpact = (typeId) => {
        getConfigInfoActionCreators.getUrgencyConfig({
            login: userInfoAruze?.login,
            type_id: Number(typeId),
            request_type: 'service_desk',
            config_type: 'urgency',
            check_config_request_rule: true,
        });
        getConfigInfoActionCreators.getImpactConfig({
            login: userInfoAruze?.login,
            type_id: Number(typeId),
            request_type: 'service_desk',
            config_type: 'impact',
            check_config_request_rule: true,
        });
    };
    return (
        <>
            <LoadingHelper openDialog={statusWork.isLoadingClone || (taskId && !dataClone)} />
            <NewServiceComponent
                onClickSave={onClickSave}
                // data
                open={open}
                createSuccess={createSuccess}
                dataItem={dataItem}
                handleClose={handleClose}
                handleClickOpen={handleClickOpen}
                listService={listService} // nhom chuc nang
                handleChangeService={handleChangeService}
                listTheme={listTheme} //chu de
                handleChangeTheme={handleChangeTheme}
                listCategory={listCategory} // loai cong viec
                handleChangeCategory={handleChangeCategory}
                listAssignDepartment={listAssignDepartment} // don vi thuc hien
                handleChangeAssignDepartment={handleChangeAssignDepartment}
                listUserAssign={listUserAssign} // nguoi thuc hien
                listUrgencyConfig={listUrgencyConfig} // muc do uu tien
                listImpactConfig={listImpactConfig} // muc do quan trong
                handleChangeFile={handleChangeFile}
                handleChangeUrgency={handleChangeUrgency}
                dataSubTask={dataSubTask} // danh sach tac vu
                listAttribute={listAttribute}
                dataUserAssign={dataUserAssign}
                listDepartment={listDepartment}
                listDepartmentByServiceId={listDepartmentByServiceId}
                dataClone={dataClone}
                handleCloneWork={handleCloneWork}
                handleChangeAttribute={handleChangeAttribute}
                isLoading={isLoading}
                handleUnitCode={handleUnitCode}
                requireUnitCode={requireUnitCode}
                dataListUnitCode={dataListUnitCode}
                handleFindUnitCode={_.debounce(handleFindUnitCode, 700)}
                fileUpload={fileUpload}
                serviceChangeServiceID={serviceChangeServiceID}
            />
        </>
    );
}
const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
    getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
    themeActionCreators: bindActionCreators(themeAction, dispatch),
    categoryActionCreators: bindActionCreators(categoryAction, dispatch),
    departmentActionCreators: bindActionCreators(departmentAction, dispatch),
    userActionCreators: bindActionCreators(userAction, dispatch),
    workActionCreators: bindActionCreators(workAction, dispatch),
    UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
    taskActionCreators: bindActionCreators(taskActions, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
    unitCodeActionCreators: bindActionCreators(unitCodeAction, dispatch),
    topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
    commonActionCreators: bindActionCreators(commonActions, dispatch),
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(CreateService);
