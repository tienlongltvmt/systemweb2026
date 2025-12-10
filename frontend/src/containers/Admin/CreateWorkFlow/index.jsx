import * as React from 'react';
import { bindActionCreators, compose } from 'redux';
import { connect, TypedUseSelectorHook, useSelector } from 'react-redux';
import { useLocation, withRouter } from 'react-router';
import { useState, useEffect } from 'react';
import * as _ from 'lodash';
import * as getListRequestAction from '@actions/configurationTopic';
import * as getThemeAction from '@actions/theme';
import * as getReasonAction from '@actions/reason';
import * as getCategoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as getfundCenterAction from '@actions/fundCenter';
import * as getCommitmentAction from '@actions/commitment';
import * as workAction from '@actions/work';
import * as workFlowAction from '@actions/workflow';
import * as taskAction from '@actions/task';
import * as unitCodeAction from '@actions/unitCode';
import CreateWorkFlowComponent from '@components/Admin/CreateWorkFlow';
import { getUserInfoAruze } from '@commons/storage';
import { convertData } from './convertData';
import * as personnelActions from '@actions/personnel';
import { useHistory } from 'react-router';
import * as assginCodeAction from '@actions/assignCode';
import { convertObjectValue } from '@constants/shared';

const dataDefault = {
    category_id: null, // loai cong viec
    default_impact: {
        id: 1,
        value: '1',
        label: 'Mức độ ưu tiên - Thông thường',
    }, // muc do quan trong
    default_urgency: {
        id: 1,
        value: '1',
        label: 'Bình thường',
    }, // muc do uu tien
    security_level: false, // muc do bao mat
    service_id: null, // nhom chuc nang
    type_id: null, // chu de
    budget_lines: [
        // bo sung ngan sach
        {
            fund_center_id: null, //Đơn vị fund center
            commitment_group_id: null, // phm phi
            budget_amount: '', //Giá trị ngân sách
            budget_advance: '', // giá trị tạm ứng
            residual_amount: '', // gia tri con lai
            cost_department_id: null, // don vi chịu chi phi
        },
    ],
    list_attribute_id: [],
    list_attribute_value_id: [],
    attributes: [
        // {
        //     attribute: '',
        //     attribute_value: ''
        // }
    ],
    is_allow_pass: false,
    name_request: '', //tieu de
    request_text: '', // mo ta cong viec
    date_created: '',
    short_name: '',
    reason_id: null,
    type: 'cms',
    user_id: false,
    note: '',
    allow_level_pass: false, // vượt cấp
    assign_department_id: false,
    date_assigned: false,
    author_department_id: false,
    chanel_ids: [],
    deliverables_line: [],
    fund_type: false,
    partner_department_id: false,
    personal_responsible_id: false,
    project_id: false,
    s_user_id: false,
    valid_date: false,
};

function WorkFlowContainer(props) {
    const {
        getConfigInfoActionCreators,
        workActionCreators,
        departmentActionCreators,
        workFlowActionCreators,
        topicActionsCreators,
        assginCodeActionCreators,
    } = props;
    const history = useHistory();
    const location = useLocation();
    const { state } = location;
    const statusWork = useSelector((state) => state.work.status);
    // const errorWork = useSelector((state) => state.work.errors);
    const statusConfig = useSelector((state) => state.config.status);
    const statusGetTheme = useSelector((state) => state.theme.status);
    const listConfig = useSelector((state) => state.config.dataConfigInfo);
    const listNewTheme = useSelector((state) => state.theme.dataListTheme);
    const statusGetCategory = useSelector((state) => state.category.status);
    // const dataCreateWork = useSelector((state) => state.work.dataCreateWork);

    const listNewCategory = useSelector((state) => state.category.dataListCategory);

    const listDepartmentByServiceId =
        useSelector((state) => state.department.dataListDepartmentByServiceId) || [];
    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    const listAttr = useSelector((state) => state.workFlow.listAttributeByType) || [];

    const listFundCenter = useSelector((state) => state.fundCenter.dataListFundCenter) || [];
    const listCommitment = useSelector((state) => state.commitment.dataListCommitment) || [];

    const dataCloneWork = useSelector((state) => state?.work?.dataCloneWork);

    const listNewAttribute = listAttr?.attribute;

    const defaultStage = {
        stage: {
            id: '',
            label: '',
            value: '',
        },
        steps: [
            {
                step: 1,
                group: null,
                category_id: null,
                department_id: null,
                atrributes: [
                    {
                        attribute_id: '',
                        value_ids: [],
                    },
                ],
            },
        ],
    };

    const [dataItem, setDataItem] = React.useState(dataDefault);
    const [listTheme, setListTheme] = React.useState([]);
    const [listCategory, setListCategory] = React.useState([]);
    const [listAttribute, setListAttribute] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(false);
    const [stageFileds, setStageFileds] = useState([defaultStage]);
    const userInfoAruze = getUserInfoAruze();
    const [dataSubTask, setDataSubTask] = React.useState([]);
    const [dataClone, setDataClone] = React.useState(null);
    const [serviceId, setServiceId] = React.useState('');
    const [categoryId, setCategoryId] = React.useState(null);
    const [typeId, setTypeIdId] = React.useState('');
    const [partnerDepartment, setPartnerDepartment] = useState(null);
    const [currentDataUpdate, setCurrentDataUpdate] = useState();
    const [selectFields, setSelectFields] = useState([{ attribute_id: '', value_ids: [] }]);
    const [filterSearch, setFilterSearch] = useState({
        login: userInfoAruze?.login,
        limit: 100,
        page: 1,
        filter_condition: {},
    });

    const [filterDepartment, setFilterDepartment] = useState({
        login: userInfoAruze?.login,
        limit: 100,
        page: 1,
        filter_condition: {},
    });

    useEffect(() => {
        workFlowActionCreators.actionResetWorkflow();
    }, []);

    // useEffect(()=>{
    //   if(filterDepartment) {
    //     getDataDepartmentInStage(filterDepartment)
    //   }
    //  },[filterDepartment])

    //  const getDataDepartmentInStage = (payload) =>{
    //   const { actionGetListDepartmentInStage } = assginCodeActionCreators

    //   if(payload?.department_id !== ''){
    //    actionGetListDepartmentInStage(payload)
    //   }else{
    //     delete payload?.department_id
    //     actionGetListDepartmentInStage(payload)
    //   }
    //  }

    useEffect(() => {
        if (serviceId !== '') {
            getTypeWorkFlow();
        }
    }, [serviceId]);

    const getTypeWorkFlow = (data) => {
        const { getListRequestTypes } = topicActionsCreators;

        if (typeof data === 'object') {
            const payload = {
                ...data,
                service_ids: [serviceId],
                active: true,
            };
            getListRequestTypes(payload);
        } else {
            const payload = {
                login: userInfoAruze?.login,
                type_menu: 'cms',
                service_ids: [serviceId],
                limit: 100,
                page: 1,
                active: true,
            };
            getListRequestTypes(payload);
        }
    };
    const handlerViewData = (data) => {
        if (data) {
            const convertList =
                data?.atrributes?.length > 0 &&
                data?.atrributes.map((item) => {
                    return {
                        attribute_id: item?.id ? item?.id : '',
                        value_ids:
                            item?.values.length > 0 ? item?.values.map((item) => item.id) : [],
                    };
                });
            setCurrentDataUpdate(data);
            setCategoryId(data?.category?.id);
            setTypeIdId(data?.subject?.id);
            setPartnerDepartment(data?.department);
            setServiceId(data?.service.id);
            const currentStage =
                Array.isArray(data?.stages) &&
                data?.stages.length > 0 &&
                data?.stages.map((item) => {
                    return {
                        stage: {
                            id: item?.id,
                            label: item?.name,
                            value: item?.id,
                        },
                        steps: item.steps.map((ele) => {
                            return {
                                step: parseInt(ele?.step),
                                id: ele?.id || undefined,
                                category_id: {
                                    id: ele.category?.id,
                                    label:
                                        ele.category.code && ele.category.name
                                            ? `[${ele?.category?.code}]-${ele?.category?.name}`
                                            : '',
                                    value: ele?.category?.id,
                                },
                                group: ele?.group || null,
                                department_id: convertObjectValue(ele?.department_id),
                                has_related_assignment_rule: ele.has_related_assignment_rule,
                                atrributes: ele?.atrributes.map((attribute) => {
                                    return {
                                        attribute_id: {
                                            id: attribute?.attribute_id,
                                            label:
                                                attribute?.attribute && attribute?.attribute_code
                                                    ? `[${attribute?.attribute_code}] - ${attribute?.attribute}`
                                                    : attribute?.attribute,
                                            value: attribute?.attribute_id,
                                        },
                                        value_ids:
                                            Array.isArray(attribute?.value_ids) &&
                                            attribute?.value_ids.length > 0
                                                ? attribute?.value_ids.map(
                                                    (valueAttribute) => valueAttribute.id
                                                )
                                                : [],
                                    };
                                }),
                            };
                        }),
                    };
                });
            if (currentStage.length > 0) {
                return setStageFileds(currentStage.concat(stageFileds));
            }
        }
    };
    const onClickSave = (params) => {
        const stages = [...stageFileds];

        // --- ÉP KIỂU ---
        const getInt = (input) => {
            if (input === undefined || input === null || input === '') return null;
            // Nếu là Object select {id, value...}
            if (typeof input === 'object' && !Array.isArray(input)) {
                return parseInt(input.id || input.value || 0) || null;
            }
            // Nếu là số hoặc chuỗi
            const num = parseInt(input, 10);
            return isNaN(num) ? null : num;
        };

        // Hàm lấy giá trị ưu tiên: Form (params) -> State (Biến lưu trữ)
        // Giúp tránh việc gửi null khi user không chạm vào ô nhập liệu
        const getValuePriority = (paramValue, stateValue) => {
            // Nếu trong Form có dữ liệu (kể cả null do user xóa), dùng Form
            if (paramValue !== undefined) {
                return getInt(paramValue);
            }
            // Nếu Form không gửi field, dùng giá trị trong State
            return getInt(stateValue);
        };
        // -------------------------------------

        // 1. Xử lý Stages
        const convertStage =
            Array.isArray(stages) &&
            stages.length > 0 &&
            stages
                .map((item) => {
                    return {
                        stage_id: getInt(item.stage),
                        steps: item.steps.map((stepItem) => {
                            return {
                                id: stepItem?.id ? +stepItem?.id : undefined,
                                step: getInt(stepItem.step),
                                category_id: getInt(stepItem.category_id),
                                group: getInt(stepItem.group),
                                department_id: getInt(stepItem.department_id),
                                atrributes: stepItem.atrributes.map((attribute) => {
                                    return {
                                        attribute_id: getInt(attribute.attribute_id) || '',
                                        value_ids: Array.isArray(attribute.value_ids)
                                            ? attribute.value_ids.map(getInt).filter(x => x !== null)
                                            : [],
                                    };
                                }),
                            };
                        }),
                    };
                })
                .filter((item, index) => index !== stages?.length - 1);

        // 2. Xử lý Attributes chung
        const convertListGeneralAttribute =
            !_.isEmpty(selectFields) &&
            selectFields.map((item) => {
                return {
                    attribute_id: getInt(item?.attribute_id),
                    value_ids: Array.isArray(item?.value_ids)
                        ? item?.value_ids.map(getInt).filter(x => x !== null)
                        : [],
                };
            });

        // Xử lý ID Workflow (Tạo mới hay Clone/Update)
        let workflowId = null;
        if (params?.force_create) {
            workflowId = null; // Bắt buộc tạo mới
        } else {
            workflowId = state?.item && state?.type !== 'clone' ? state?.item?.id : null;
        }

        // Xử lý 4 trường thông tin quan trọng nhất

        const finalServiceId = getValuePriority(params?.service_id, serviceId);
        const finalTypeId = getValuePriority(params?.type_id, typeId);
        const finalCategoryId = getValuePriority(params?.category_id, categoryId);
        // Lưu ý: State lưu Department tên là partnerDepartment
        const finalDepartmentId = getValuePriority(params?.assign_department_id, partnerDepartment);


        // --- Log ---
        // console.log(">>> FINAL PAYLOAD:", {
        //     id: workflowId,
        //     service: finalServiceId,
        //     subject: finalTypeId,
        //     category: finalCategoryId,
        //     department: finalDepartmentId,
        //     force_create: params?.force_create
        // });
        // -----------------------------------------------------------

        const data = {
            login: 'admin',
            workflow_data: {
                id: workflowId,
                general: {
                    is_private: params.is_private,

                    service_id: finalServiceId,
                    subject_id: finalTypeId,
                    category_id: finalCategoryId,
                    department_id: finalDepartmentId,

                    atrributes: convertListGeneralAttribute,
                    stages: convertStage,
                },
            },
        };

        const { createListWorkFlowAction } = workFlowActionCreators;
        return createListWorkFlowAction(data);
    };

    useEffect(() => {
        getListStageSaga();
    }, []);

    const getListStageSaga = () => {
        const { getListStageAction } = workFlowActionCreators;

        const payload = {
            login: userInfoAruze?.login,
        };
        getListStageAction(payload);
    };

    const getListCategoryCreate = (payload) => {
        const { getListCategoryV2 } = workFlowActionCreators;
        getListCategoryV2(payload);
    };

    const handleSearchCategory = () => {
        console.log('search here');
    };

    const onChangeService = (data) => {
        setListTheme([]);
        setListCategory([]);
        setDataSubTask([]);
        setDataItem({
            ...dataItem,
            type_id: null,
            category_id: null,
            service_id: data,
            attributes: [],
        });
        setServiceId(data?.value);
    };

    const handleChangeAssignDepartment = (event) => {
        setPartnerDepartment(event);
    };

    const onChangeTheme = (data) => {
        const stage = [...stageFileds];
        stage
            .map((e) => e.steps)
            .map((step) => step.atrributes)
            .map((attr) => {
                return {
                    attribute_id: '',
                    value_ids: [],
                };
            });
        setListCategory([]);
        setListAttribute([]);
        setDataSubTask([]);
        setTypeIdId(data?.value);
        setDataItem({ ...dataItem, type_id: data });
    };

    useEffect(() => {
        if (typeId) {
            const data = {
                typeId: typeId,
            };
            getListAttributeConfig(data);
        }
    }, [typeId]);
    const getListAttributeConfig = (data) => {
        workFlowActionCreators.getListAttributeByType({
            login: userInfoAruze?.login,
            request_type: 'cms',
            config_type: 'attribute',
            type_id: parseInt(data?.typeId),
        });
        getListCategoryCreate({
            login: userInfoAruze?.login,
            filter_condition: { type_id: parseInt(data?.typeId) },
            type_menu: 'cms',
        });
    };

    const onChangeCategory = (data) => {
        setDataSubTask([]);
        setDataItem({ ...dataItem, category_id: data });
        setCategoryId(data?.value);
    };
    const handleCloneWork = (event) => {
        const request_id = event?.id;
        const { cloneWork } = workActionCreators;
        cloneWork({ request_id });
    };

    const paramsForm = (data) => {
        setDataItem(data);
    };

    useEffect(() => {
        getConfigInfoActionCreators.getConfigInfo({
            login: userInfoAruze?.login,
            config_type: 'service',
            limit: 100,
            page: 1,
        });
        assginCodeActionCreators.getListDepartmentAction({
            login: userInfoAruze?.login,
            limit: 20,
            page: 1,
            filter_condition: {},
            // get_user_department: true, comment code
        });
    }, []);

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

    useEffect(() => {
        getConfigInfoActionCreators.resetConfig();
    }, []);

    useEffect(() => {
        // get data clone TODO
        const { isCloneWork } = statusWork;
        if (isCloneWork) {
            setCategoryId(dataCloneWork?.category_id);
            setTypeIdId(dataCloneWork?.type_id);
            setDataClone({
                ...dataDefault,
                ...convertData(dataCloneWork),
            });

            workActionCreators.resetWork();
        }
    }, [statusWork]);

    useEffect(() => {
        if (statusGetTheme?.isGetList) {
            setListTheme(listNewTheme);
        }
    }, [statusGetTheme]);

    useEffect(() => {
        if (statusConfig?.isGetAttributeConfig) {
            setListAttribute(convertAttr(listNewAttribute));
            setDataItem({ ...dataItem, attributes: convertAttr(listNewAttribute) });
        }
    }, [statusConfig?.isGetAttributeConfig]);

    useEffect(() => {
        if (statusGetCategory?.isGetList) {
            setListCategory(listNewCategory);
        }
    }, [statusGetCategory]);

    const listService = listConfig?.list_service || [];

    return (
        <CreateWorkFlowComponent
            onClickSave={onClickSave}
            onChangeService={onChangeService}
            onChangeTheme={onChangeTheme}
            onChangeCategory={onChangeCategory}
            handleCloneWork={handleCloneWork}
            currentDataUpdate={currentDataUpdate}
            setCurrentDataUpdate={setCurrentDataUpdate}
            setSelectFields={setSelectFields}
            // data
            selectFields={selectFields}
            dataDefault={dataDefault}
            listService={listService} // nhom chuc nang
            listTheme={listTheme} // chu de
            listCategory={listCategory} // loai cong viec
            listAttribute={listAttribute} // danh sach thuoc tinh
            listDepartment={listDepartment} // don vi chiu chi phi
            dataItem={dataItem}
            listNewAttribute={listNewAttribute}
            handleChangeAssignDepartment={handleChangeAssignDepartment}
            // handleChangeAttribute={handleChangeAttribute}
            listDepartmentByServiceId={listDepartmentByServiceId}
            paramsForm={paramsForm}
            dataSubTask={dataSubTask} // danh sach tac vu
            dataClone={dataClone}
            isLoading={isLoading}
            defaultStage={defaultStage}
            stageFileds={stageFileds}
            setStageFileds={setStageFileds}
            getTypeWorkFlow={getTypeWorkFlow}
            categoryId={categoryId}
            serviceId={serviceId}
            typeId={typeId}
            setFilterDepartment={setFilterDepartment}
            filterDepartment={filterDepartment}
            handlerViewData={handlerViewData}
        />
    );
}
const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
    getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
    topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
    getThemeActionCreators: bindActionCreators(getThemeAction, dispatch),
    getCategoryActionCreators: bindActionCreators(getCategoryAction, dispatch),
    getReasonActionCreators: bindActionCreators(getReasonAction, dispatch),
    getfundCenterActionCreators: bindActionCreators(getfundCenterAction, dispatch),
    getCommitmentActionCeators: bindActionCreators(getCommitmentAction, dispatch),
    departmentActionCreators: bindActionCreators(departmentAction, dispatch),
    workActionCreators: bindActionCreators(workAction, dispatch),
    workFlowActionCreators: bindActionCreators(workFlowAction, dispatch),
    taskActionCreators: bindActionCreators(taskAction, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
    assginCodeActionCreators: bindActionCreators(assginCodeAction, dispatch),
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(WorkFlowContainer);
