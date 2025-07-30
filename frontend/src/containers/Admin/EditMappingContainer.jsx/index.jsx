import * as React from 'react';
import { bindActionCreators, compose } from 'redux';
import { connect, useSelector } from 'react-redux';
import { useLocation, useParams, withRouter } from 'react-router';
import { useState, useEffect } from 'react';
import * as _ from 'lodash';
import * as getListRequestAction from '@actions/configurationTopic';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as workAction from '@actions/work';
import * as workFlowAction from '@actions/workflow';
import { getUserInfoAruze } from '@commons/storage';
import { useHistory } from 'react-router';
import EditMapping from '@components/Admin/EditMapping';
import * as mappingAction from '@services/actions/mapping';
import * as assginCodeAction from '@actions/assignCode';
import { convertDateToSubmit } from '@constants/shared';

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

function EditMappingContainer(props) {
  const {
    getConfigInfoActionCreators,
    workActionCreators,
    departmentActionCreators,
    workFlowActionCreators,
    topicActionsCreators,
    mappingActionCreators,
    assginCodeActionCreators
  } = props;
  const history = useHistory();
  const location = useLocation();
  const { state } = location;
  const { id } = useParams()
  const statusWork = useSelector((state) => state.work.status);
  // const errorWork = useSelector((state) => state.work.errors);
  const statusConfig = useSelector((state) => state.config.status);
  const statusGetTheme = useSelector((state) => state.theme.status);
  const listConfig = useSelector((state) => state.config.dataConfigInfo);
  const listNewTheme = useSelector((state) => state.theme.dataListTheme);
  const statusGetCategory = useSelector((state) => state.category.status);
  // const dataCreateWork = useSelector((state) => state.work.dataCreateWork);

  const listNewCategory = useSelector(
    (state) => state.category.dataListCategory
  );

  const listDepartmentByServiceId =
    useSelector((state) => state.department.dataListDepartmentByServiceId) ||
    [];
  const listDepartment =
    useSelector((state) => state.department.dataListDepartment) || [];
  const listAttr =
    useSelector((state) => state.workFlow.listAttributeByType) || [];


  const listNewAttribute = listAttr?.attribute?.length > 0 ? listAttr?.attribute.map(item => {
    return {
      ...item,
      attribute: item?.attribute_code && item?.attribute ? `[${item?.attribute_code}] - ${item?.attribute}` : item?.attribute,
      attribute_value:item?.attribute_value?.length > 0 ? item?.attribute_value.map((att) => {
        return {
          ...att,
          attribute_value: att?.attribute_code && att?.attribute_value ? `[${att.attribute_code}] - ${att.attribute_value}` : att.attribute_value,
        }
      }) : []
    }
  }) : []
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
  const [serviceId, setServiceId] = React.useState('');
  const [categoryId, setCategoryId] = React.useState(null);
  const [typeId, setTypeIdId] = React.useState('');
  const [partnerDepartment, setPartnerDepartment] = useState(null);
  const [currentDataUpdate, setCurrentDataUpdate] = useState();
  const [isChecked,setIsChecked] = useState(false);
  const [selectFields, setSelectFields] = useState([
    { attribute_id: '', value_ids: [] },
  ]);
  const [filterCode, setFilterSearch] = useState({
    login: userInfoAruze?.login,
    limit: 100,
    page: 1,
    filter_condition: {},
  });

  useEffect(()=>{
    // handleGetCode(filterCode)
  },[filterCode])
  const handleGetCode = (payload) =>{
  const { getListCodeAction } = assginCodeActionCreators;
  getListCodeAction(payload)
  }

  useEffect(() => {
    getTypeWorkFlow();
  }, []);

  const getTypeWorkFlow = () => {
    const { getListRequestTypes } = topicActionsCreators;
      const payload = {
        login: userInfoAruze?.login,
        type_menu: 'cms',
        service_ids: [],
        limit: 100,
        page: 1,
        active: true,
      }
  getListRequestTypes(payload);
};
  useEffect(() => {
    if (state && state?.item) {
      const data = state?.item;
      setCurrentDataUpdate(data);
      setCategoryId(data?.request_category?.id);
      setTypeIdId(data?.request_type?.id);
      setPartnerDepartment(data?.department?.id);
    }
  }, []);
  const onClickSave = (params) => {
    const {assign_department_id,active_from,active_to,active,sla_normal,sla_emergency,attributes,assignment_code  } = params
    const listIdsAttribute = selectFields.length > 0
      ? selectFields.map(item => item?.value_ids?.map(v => v?.id)).flat()
      : [];
      const dataUpdate ={
        login: userInfoAruze?.login,
          data: {
              id: +id,
              assignment_code_id: assignment_code.id,
              sla_normal: sla_normal,
              department_id: assign_department_id.id,
              attribute_values: Array.isArray(listIdsAttribute) && listIdsAttribute.length > 0 ? listIdsAttribute : [],
              sla_emergency: sla_emergency,
              active_from:convertDateToSubmit(active_from),
              active_to:convertDateToSubmit(active_to),
              active: active.value ==='true' ? true : false,
              admin:isChecked,
          }
      }
       mappingActionCreators.updateActiveMapping(dataUpdate)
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

  const onChangeService = (data) => {
    setListTheme([]);
    setListCategory([]);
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
    setDataItem({ ...dataItem, category_id: data });
    setCategoryId(data?.value);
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
    departmentActionCreators.getListDepartment({
      login: userInfoAruze?.login,
      limit: 100,
      page: 1,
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
    <EditMapping
      onClickSave={onClickSave}
      onChangeService={onChangeService}
      onChangeTheme={onChangeTheme}
      onChangeCategory={onChangeCategory}
      currentDataUpdate={currentDataUpdate}
      setCurrentDataUpdate={setCurrentDataUpdate}
      setSelectFields={setSelectFields}
      setFilterSearch={setFilterSearch}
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
      isLoading={isLoading}
      getTypeWorkFlow={getTypeWorkFlow}
      categoryId={categoryId}
      serviceId={serviceId}
      typeId={typeId}
      isChecked={isChecked}
      setIsChecked={setIsChecked}
    />
  );
}
const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
  getConfigInfoActionCreators: bindActionCreators(
    getConfigInfoAction,
    dispatch
  ),
  topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
  mappingActionCreators: bindActionCreators(mappingAction, dispatch),
  departmentActionCreators: bindActionCreators(departmentAction, dispatch),
  workActionCreators: bindActionCreators(workAction, dispatch),
  assginCodeActionCreators: bindActionCreators(assginCodeAction, dispatch),
  workFlowActionCreators: bindActionCreators(workFlowAction, dispatch),
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(EditMappingContainer);
