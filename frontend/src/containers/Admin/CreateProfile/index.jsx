import * as React from 'react';
import { bindActionCreators, compose } from 'redux';
import { connect, useSelector, useDispatch } from 'react-redux';
import { withRouter } from 'react-router';
import { useState, useEffect } from 'react';
import * as moment from 'moment';
import * as _ from 'lodash';
import * as getThemeAction from '@actions/theme';
import * as getReasonAction from '@actions/reason';
import * as getCategoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as getfundCenterAction from '@actions/fundCenter';
import * as getCommitmentAction from '@actions/commitment';
import * as workAction from '@actions/work';
import * as uploadFileAction from '@actions/uploadFile';
import * as taskAction from '@actions/task';
import { listDefaultUrgency } from '@constants/defaultValue';
import { getUserInfoAruze } from '@commons/storage';
import { convertData } from './convertData';
import CreateProfileComponent from '@components/Admin/CreateProfile';
import { convertModule } from '@commons/utils';
import * as personnelActions from '@actions/personnel';
import { setTemplate } from '@commons/storage';
import { convertTimeStampLocalToUTC } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router';
import * as getListRequestAction from '@actions/configurationTopic';
import { dataItemAction } from '@services/actions/search';

const dataDefault = {
    category_id: null, // loai cong viec
    default_impact: {
        id: 1,
        value: '1',
        label: 'Mức độ quan trọng - Thông thường',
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

function CreateProfile(props) {
    const {
        getConfigInfoActionCreators,
        getThemeActionCreators,
        getCategoryActionCreators,
        getReasonActionCreators,
        getfundCenterActionCreators,
        getCommitmentActionCeators,
        departmentActionCreators,
        workActionCreators,
        UploadFileActionCreators,
        taskActionCreators,
        personnelActionsCreators,
        topicActionsCreators,
    } = props;
    const history = useHistory();
    const dispatch = useDispatch();

    const statusWork = useSelector((state) => state.work.status);
    const errorWork = useSelector((state) => state.work.errors);
    const statusConfig = useSelector((state) => state.config.status);
    const statusGetTheme = useSelector((state) => state.theme.status);
    const listConfig = useSelector((state) => state.config.dataConfigInfo);
    const listNewTheme = useSelector((state) => state.theme.dataListTheme);
    const statusGetCategory = useSelector((state) => state.category.status);
    const dataCreateWork = useSelector((state) => state.work.dataCreateWork);
    const listReason = useSelector((state) => state.reason.dataListReason) || [];
    const listNewCategory = useSelector((state) => state.category.dataListCategory);
    const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
    const listFundCenter = useSelector((state) => state.fundCenter.dataListFundCenter) || [];
    const listCommitment = useSelector((state) => state.commitment.dataListCommitment) || [];
    const statusUpload = useSelector((state) => state.uploadFile.status);
    const listSubTask = useSelector((state) => state.task.dataListTask);
    const dataCloneWork = useSelector((state) => state?.work?.dataCloneWork);
    const listPersonnel = useSelector((state) => state.personnel.dataListPersonnel);
    const listUserDepartment = useSelector((state) => state.department.dataListUser);
    const listUrgencyConfig = useSelector((state) => state.config.dataUrgencyConfig);
    const listImpactConfig = useSelector((state) => state.config.dataImpactConfig);
    const listNewAttribute = useSelector((state) => state.configTopic.listAttributes) || [];
    const statusConfigGruation = useSelector((state) => state.configTopic.status);
    const [dataItem, setDataItem] = React.useState(dataDefault);
    const [listTheme, setListTheme] = React.useState([]);
    const [listCategory, setListCategory] = React.useState([]);
    const [listAttribute, setListAttribute] = React.useState([]);
    const [fileUpload, setFileUpload] = React.useState([]);
    const [isUrgency, setIsUrgency] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    console.log('dataDefault, ,  ', dataDefault);

    const userInfoAruze = getUserInfoAruze();
    const [dataSubTask, setDataSubTask] = React.useState([]);
    const [dataClone, setDataClone] = React.useState(null);
    const [categoryId, setCategoryId] = React.useState(null);
    const [typeId, setTypeIdId] = React.useState(null);
    const [isSaveTemplate, setIsSaveTemplate] = React.useState(false);
    const [label, setLabel] = React.useState('');
    const [partnerDepartment, setPartnerDepartment] = useState(null);

    const onClickSave = (params) => {
        const dataSave = _.omit(dataItem, [
            'attributes',
            'total_budget',
            'isLevelPass',
            'isSaveTemplate',
        ]);
        setIsLoading(true);
        setIsSaveTemplate(params?.isSaveTemplate);
        setLabel(params.name_request);
        const convertBugetLine = params.budget_lines.map((bdg) => {
            const newbudget = {
                fund_center_id: Number(bdg.fund_center_id?.value),
                commitment_group_id: Number(bdg.commitment_group_id?.value),
                budget_amount: Number(bdg.budget_amount),
                residual_amount: Number(bdg.residual_amount),
                advance_amount: Number(bdg.advance_amount),
                cost_department_id: Number(bdg.cost_department_id?.value), // don vi chiu chi phi
            };
            return newbudget;
        });
        let arrAttr = [];
        let arrAttrValue = [];
        const paramCreate = {
            ...dataSave,
            is_request_budget: _.get(params, 'isBudget', false),
            allow_level_pass: _.get(params, 'isLevelPass', false),
            category_id: Number(params.category_id?.value), // loai cong viec
            default_impact: params.default_impact.value, // muc do quan trong
            default_urgency: params.default_urgency.value, // muc do uu tien
            security_level: false, // muc do bao mat
            service_id: Number(params.service_id.value), // nhom chuc nang
            type_id: Number(params.type_id.value), // chu de
            s_user_id: params?.isAssigned ? Number(params.s_user_id?.value) : false, // nguoi chu tri
            partner_department_id: params?.isAssigned
                ? Number(params.partner_department_id?.value)
                : false, // Phòng ban chủ trì
            budget_lines: convertBugetLine,
            list_attribute_id: _.isEmpty(params.attributes)
                ? []
                : params.attributes.map((attr) => {
                      arrAttr = arrAttr.concat(attr?.attribute_id?.value);
                      return arrAttr;
                  }),
            list_attribute_value_id: _.isEmpty(params.attributes)
                ? []
                : params?.attributes.forEach((attr) => {
                      if (attr.attribute_value_id?.value) {
                          arrAttrValue = arrAttrValue.concat(attr.attribute_value_id.value);
                          return arrAttrValue;
                      }
                      return arrAttrValue;
                  }),
            name_request: params.name_request, // tieu de
            request_text: params.request_text, // mo ta cong viec
            date_created: convertTimeStampLocalToUTC(
                moment().format('YYYY-MM-DD HH:mm:ss'),
                'YYYY-MM-DD HH:mm:ss'
            ), // date line 'YYYY-MM-DD HH:mm:ss'
            short_name: params.short_name,
            reason_id: params.reason_id?.value || false,
            note: params.note,
            created_by_id: userInfoAruze.uid,
            author_department_id: userInfoAruze?.department_id,
        };
        if (!_.get(params, 'isBudget', false)) {
            paramCreate.budget_lines = [];
            paramCreate.short_name = '';
        }
        if (!isUrgency) {
            (paramCreate.allow_level_pass = false),
                (paramCreate.reason_id = false),
                (paramCreate.note = '');
        }
        workActionCreators.creatWork({
            login: userInfoAruze?.login,
            data: {
                ...paramCreate,
                list_attribute_id: arrAttr,
                list_attribute_value_id: arrAttrValue,
            },
        });
    };
    const onChangeService = (data) => {
        // chon nhom chuc nang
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
        dispatch(
            dataItemAction({
                ...dataItem,
                type_id: null,
                category_id: null,
                service_id: data,
                attributes: [],
            })
        );

        getThemeActionCreators.getListTheme({
            login: userInfoAruze?.login,
            type_menu: 'cms',
            service_id: parseInt(data?.value),
            limit: 100, // todo next page select
            page: 1,
        });
    };

    const onChangeTheme = (data) => {
        setListCategory([]);
        setListAttribute([]);
        setDataSubTask([]);
        setTypeIdId(data?.value);
        setDataItem({ ...dataItem, type_id: data });
        dispatch(dataItemAction({ ...dataItem, type_id: data }));

        getCategoryActionCreators.getListCategory({
            login: userInfoAruze?.login,
            type_id: parseInt(data?.value), // type
            type_menu: 'cms',
            limit: 100, // todo next page select
            page: 1,
        });
        getConfigInfoActionCreators.getUrgencyConfig({
            login: userInfoAruze?.login,
            type_id: Number(typeId),
            request_type: 'cms',
            config_type: 'urgency',
        });
        getConfigInfoActionCreators.getImpactConfig({
            login: userInfoAruze?.login,
            type_id: Number(typeId),
            request_type: 'cms',
            config_type: 'impact',
        });
        if (!partnerDepartment) {
            // getConfigInfoActionCreators.getAttributeConfig(
            //     {
            //         login:userInfoAruze?.login,
            //         request_type: 'cms',
            //         config_type: 'attribute',
            //         type_id: parseInt(data?.value),
            //         department_id: Number(userInfoAruze.department_id)
            //     });
            getListAttributes(data?.value);
        }
    };

    const getListAttributes = (data) => {
        const { getAllListAttributes } = topicActionsCreators;

        const payload = {
            login: userInfoAruze?.login,
            type_id: data,
            page: 1,
            limit: 100,
        };
        getAllListAttributes(payload);
    };
    const onChangeCategory = (data) => {
        setDataSubTask([]);
        setDataItem({ ...dataItem, category_id: data });
        dispatch(dataItemAction({ ...dataItem, category_id: data }));

        setCategoryId(data?.value);
    };

    const handleGetSubTask = async (dataCMS) => {
        let arrAttr = [];
        let arrAttrValue = [];
        const paramsListSubTask = await {
            type_id: Number(dataCMS.type_id.value), // chu de
            category_id: Number(dataCMS.category_id?.value), // loai cong viec
            default_urgency: dataCMS.default_urgency.value, // muc do uu tien
            assign_department: dataCMS.assign_department_id.value,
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
        };
        await getSubTask({
            type_id: paramsListSubTask.type_id,
            category_id: paramsListSubTask.category_id,
            attribute_ids: arrAttr,
            attribute_value_ids: arrAttrValue,
            default_urgency: paramsListSubTask.default_urgency,
            assign_department: paramsListSubTask.assign_department,
        });
    };

    const getSubTask = (paramsListSubTask) => {
        // taskActionCreators.getListTask({
        //     login: userInfoAruze?.login,
        //     type: 'cms',
        //     project_management_id: false,
        //     project_id: false,
        //     assign_department: paramsListSubTask?.assign_department || false,
        //     type_id: paramsListSubTask?.type_id ? parseInt(paramsListSubTask?.type_id) : false,
        //     category_id: paramsListSubTask?.category_id ? parseInt(paramsListSubTask?.category_id) : false,
        //     attribute_value_ids: paramsListSubTask?.attribute_value_ids || [],
        //     default_urgency: paramsListSubTask?.default_urgency || '1',
        //     attribute_ids: paramsListSubTask?.attribute_ids || [],
        // });
    };

    // const handleIsLevelPass= (data) => {
    //     setDataItem({...data, allow_level_pass:!isLevelPass });
    //     setIsLevelPass(!isLevelPass);
    // };
    const handleChangePartnerDepartment = (data) => {
        const partnerDepartmentId = data?.value;
        setPartnerDepartment(partnerDepartmentId);
        departmentActionCreators.getUserDepartment({
            login: userInfoAruze?.login,
            limit: 50,
            partner_department_id: Number(partnerDepartmentId),
            page: 1,
        });
    };

    const handleChangeFile = (listFile) => {
        setFileUpload(listFile);
    };
    const handleChangeBudgetLines = (data) => {
        setDataItem({ ...dataItem, budget_lines: data });
        dispatch(dataItemAction({ ...dataItem, budget_lines: data }));
    };
    const handleChangeUrgency = (data) => {
        setIsUrgency(data === listDefaultUrgency[1]);
    };
    const handleCloneWork = (event) => {
        const request_id = event?.id;
        const { cloneWork } = workActionCreators;
        cloneWork({ request_id });
    };

    const paramsForm = (data) => {
        setDataItem(data);
        dispatch(dataItemAction(data));
    };

    useEffect(() => {
        if (!_.isEmpty(convertModule(listSubTask, 'state')) && typeId && categoryId) {
            setDataSubTask(convertModule(listSubTask, 'state'));
        }
    }, [listSubTask]);

    useEffect(() => {
        // listInit nhom chuc nang
        getConfigInfoActionCreators.getConfigInfo({
            login: userInfoAruze?.login,
            config_type: 'service', // cms => ho so, service desk => dich vu ho tro, task => giao việc
            limit: 100, // todo next page select
            page: 1,
        });
        getfundCenterActionCreators.getListFundCenter({
            login: userInfoAruze?.login,
            limit: 100, // todo next page select
            page: 1,
        });
        getCommitmentActionCeators.getListCommitment({
            login: userInfoAruze?.login,
            limit: 100, // todo next page select
            page: 1,
        });

        departmentActionCreators.getListDepartment({
            login: userInfoAruze?.login,
            limit: 100,
            page: 1,
        });
        getReasonActionCreators.getListReason({
            login: userInfoAruze?.login,
            limit: 100,
            page: 1,
        });
        // personnelActionsCreators.getListPersonnel({
        //     limit:100,
        //     page:1
        // });
        //
        // taskActionCreators.getListTask({
        //     login: userInfoAruze?.login,
        //     type_id: 1554,
        //     category_id: 133
        // });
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
            setIsUrgency(String(dataCloneWork.default_urgency) === '2');

            workActionCreators.resetWork();
        }
    }, [statusWork]);

    useEffect(() => {
        if (statusGetTheme?.isGetList) {
            setListTheme(listNewTheme);
        }
    }, [statusGetTheme]);

    useEffect(() => {
        if (statusConfigGruation.isGetListAttribute && listNewAttribute?.attribute?.length > 0) {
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
                          };
                      })
                    : [];
            setListAttribute(convertAttr);
            setDataItem({ ...dataItem, attributes: convertAttr });
            dispatch(dataItemAction({ ...dataItem, attributes: convertAttr }));
        }
    }, [statusConfigGruation.isGetListAttribute]);

    useEffect(() => {
        if (statusGetCategory?.isGetList) {
            setListCategory(listNewCategory);
        }
    }, [statusGetCategory]);

    useEffect(() => {
        const { isCreateWork } = statusWork;
        if (errorWork && !isCreateWork) {
            setIsLoading(false);
        }
        if (isCreateWork) {
            setIsUrgency(false);
            if (isSaveTemplate) {
                setTemplate('cms', { value: dataCreateWork.request_id, label: label });
            }
            if (fileUpload && fileUpload.length > 0) {
                const transactionObjId = dataCreateWork.request_id;
                const emailLogin = userInfoAruze?.login;
                const formDataUploadFile = new FormData();
                formDataUploadFile.append('request_id', transactionObjId);
                formDataUploadFile.append('login', emailLogin);

                for (let i = 0; i < fileUpload.length; i++) {
                    formDataUploadFile.append('file', fileUpload[i]);
                }
                setTimeout(() => {
                    UploadFileActionCreators.upLoadFile(formDataUploadFile);
                    history.push(`${PATH_ROUTE.dashboard}?assign=show`);
                    setIsLoading(false);
                }, 1000);
            } else {
                setIsLoading(false);
                history.push(`${PATH_ROUTE.dashboard}?assign=show`);
            }
        }
    }, [statusWork]);
    const listService = listConfig?.list_service || [];

    useEffect(() => {
        handleRefreshListAttribute();
    }, []);

    const handleRefreshListAttribute = () => {
        const { resetListAllAttribute } = topicActionsCreators;
        resetListAllAttribute();
        setListAttribute([]);
    };
    return (
        <CreateProfileComponent
            onClickSave={onClickSave}
            onChangeService={onChangeService}
            onChangeTheme={onChangeTheme}
            handleChangeFile={handleChangeFile}
            handleChangeBudgetLines={handleChangeBudgetLines}
            handleChangeUrgency={handleChangeUrgency}
            onChangeCategory={onChangeCategory}
            handleChangePartnerDepartment={handleChangePartnerDepartment}
            handleCloneWork={handleCloneWork}
            handleGetSubTask={handleGetSubTask}
            // data
            dataDefault={dataDefault}
            listService={listService} // nhom chuc nang
            listTheme={listTheme} // chu de
            listCategory={listCategory} // loai cong viec
            listReason={listReason} // ly do
            listFundCenter={listFundCenter} // don vi nhan ngan sach
            listCommitment={listCommitment} // nhom chi phi
            listAttribute={listAttribute} // danh sach thuoc tinh
            listDepartment={listDepartment} // don vi chiu chi phi
            dataItem={dataItem}
            isUrgency={isUrgency}
            listNewAttribute={listNewAttribute.attribute}
            paramsForm={paramsForm}
            dataSubTask={dataSubTask} // danh sach tac vu
            dataClone={dataClone}
            listUserDepartment={listUserDepartment} // nguoi chu tri
            isLoading={isLoading}
            listUrgencyConfig={listUrgencyConfig} // muc do uu tien
            listImpactConfig={listImpactConfig} // muc do quan trong
        />
    );
}
const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
    getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
    getThemeActionCreators: bindActionCreators(getThemeAction, dispatch),
    getCategoryActionCreators: bindActionCreators(getCategoryAction, dispatch),
    getReasonActionCreators: bindActionCreators(getReasonAction, dispatch),
    getfundCenterActionCreators: bindActionCreators(getfundCenterAction, dispatch),
    getCommitmentActionCeators: bindActionCreators(getCommitmentAction, dispatch),
    departmentActionCreators: bindActionCreators(departmentAction, dispatch),
    workActionCreators: bindActionCreators(workAction, dispatch),
    UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
    taskActionCreators: bindActionCreators(taskAction, dispatch),
    topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(CreateProfile);
