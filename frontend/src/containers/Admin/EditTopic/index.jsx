import * as React from 'react';
import { bindActionCreators, compose } from 'redux';
import { connect, TypedUseSelectorHook, useSelector } from 'react-redux';
import { useLocation, useParams, withRouter } from 'react-router';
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
import EditTopicComponent from '@components/Admin/EditTopic';
import { getUserInfoAruze } from '@commons/storage';
import { convertData } from './convertData';
import * as personnelActions from '@actions/personnel';
import { useHistory } from 'react-router';
import moment from 'moment';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { convertDateToSubmit } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';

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

function EditTopicContainer(props) {
  const { getConfigInfoActionCreators, workActionCreators, departmentActionCreators, workFlowActionCreators, topicActionsCreators } = props;
  const history = useHistory();
  const location = useLocation();
  const { state } = location;
  const { id } = useParams();
  const statusWork = useSelector((state) => state.work.status);
  // const errorWork = useSelector((state) => state.work.errors);
  const statusConfig = useSelector((state) => state.config.status);
  const statusGetTheme = useSelector((state) => state.theme.status);
  const listConfig = useSelector((state) => state.config.dataConfigInfo);
  const listNewTheme = useSelector((state) => state.theme.dataListTheme);
  const statusGetCategory = useSelector((state) => state.category.status);
  const dataNewDetail = useSelector((state) => state.configTopic.dataDetailConfigurationTopic);
  // const dataCreateWork = useSelector((state) => state.work.dataCreateWork);

  const listNewCategory = useSelector((state) => state.category.dataListCategory);

  const listDepartmentByServiceId = useSelector((state) => state.department.dataListDepartmentByServiceId) || [];
  const listDepartment = useSelector((state) => state.department.dataListDepartment) || [];
  const listAttr = useSelector((state) => state.workFlow.listAttributeByType) || [];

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
  const [itemsCategorySelected,setItemsCategorySelected]  = useState([])
  const [isLoadingAttribute,setIsLoadingAttribute]  = useState([])
  const [pageCategory,setPageCategory]  = useState(1)
  const [limitCategory,setLimitCategory]  = useState(20)
  const [pageAttribute,setPageAttribute]  = useState(1)
  const [limitAttribute,setLimitAttribute]  = useState(20)
  const [attributeSearch,setAttributeSearch]  = useState('')
  const [dataCategoryRequest,setDataCategoryRequest]  = useState([])
  const [totalCategory,setTotalCategory]  = useState(0)
  const [totalAttributes,setTotalAttributes]  = useState(0)
  const [listAttributes,setListAttributes]  = useState(0)
  const [dataItem, setDataItem] = React.useState(dataDefault);
  const [listTheme, setListTheme] = React.useState([]);
  const [listCategory, setListCategory] = React.useState([]);
  const [listAttribute, setListAttribute] = React.useState([]);
  const [isLoadingCategory, setIsLoadingCategory] = React.useState(false);
  const [stageFileds, setStageFileds] = useState([defaultStage]);
  const userInfoAruze = getUserInfoAruze();
  const [dataSubTask, setDataSubTask] = React.useState([]);
  const [dataClone, setDataClone] = React.useState(null);
  const [serviceId, setServiceId] = React.useState('');
  const [serviceIds, setServiceIds] = React.useState([]);
  const [categoryId, setCategoryId] = React.useState(null);
  const [typeId, setTypeIdId] = React.useState('');
  const [partnerDepartment, setPartnerDepartment] = useState(null);
  const [currentDataUpdate, setCurrentDataUpdate] = useState();
  const [selectedCategory, setSelectedCategory] = useState([]);
  const [selectedAttributesTable, setSelectedAttributes] = useState([]);
  const [selectFields, setSelectFields] = useState([{ attribute_id: '', value_ids: [] }]);
  const [filterSearch, setFilterSearch] = useState({
    login: userInfoAruze?.login,
    limit: 100,
    page: 1,
    filter_condition: {},
  });
  const [categorySearch,setCategorySearch] = React.useState('')
  // get detail
  useEffect(() => {
    if (state && state.item.id) {
      const payload = {
        id: state.item.id,
        login: userInfoAruze?.login,
        type_menu: 'cms',
        service_ids: [],
        limit: 100,
        page: 1,
        active: true,
      };
      getDetailRequestType(payload);
    }
  }, [state]);

  const getDetailRequestType = (payload) => {
    const { getDetailRequestType } = topicActionsCreators;
    getDetailRequestType(payload);
  };

  //
  useEffect(() => {
    if (serviceId !== '') {
      getTypeWorkFlow(serviceId);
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
  useEffect(() => {
    if (state && state?.item) {
      const data = state?.item;
      setCurrentDataUpdate(data);
      // Lấy tất cả service IDs từ array
      const ids = data?.service_ids?.map(item => item.id) || [];
      setServiceIds(ids);
      // Giữ lại serviceId cho backward compatibility
      setServiceId(ids[0] || '');
    }
  }, []);
  const onClickSave = (params) => {
    const { updateListRequestTypes } = topicActionsCreators;
    const newData = _.uniqBy([...itemsCategorySelected,...dataNewDetail?.DATA?.category_ids],'id')
    const valueCategory = 
    newData?.length > 0 && selectedCategory?.length > 0
        ? newData
            .filter((i) => selectedCategory.includes(i.id))
            .map((cate) => {
              return { id: cate.id, cms: cate.cms, service_desk: cate.service_desk, task: cate.task };
            })
        : [];
    const result = state?.item?.service_ids?.map(item => item.id)
    const payloadUpdate = {
      login: userInfoAruze?.login,
      ids: [state.item.id],
      data: {
        name: params.type_id,
        service_ids: result,
        attribute_ids: selectedAttributesTable?.length > 0 ? selectedAttributesTable : [],
        categ_ids: valueCategory || [],
        active: params?.active && params?.active?.value === 'true' ? true : false,
        from_active: convertDateToSubmit(params.active_from),
        to_active: convertDateToSubmit(params.active_to),
        parent_id: params?.parent_code?.id ? +params?.parent_code?.id : null,
        is_fund:params.is_fund,
        description:params?.description ? params?.description : '',
        key_topic:params?.key_topic,
        protected:params?.is_security
      },
    };
    updateListRequestTypes(payloadUpdate);
  };



  const handleSearchCategory = React.useCallback((event) => {
    if(!_.isEmpty(event)){
      setPageCategory(1)
      setCategorySearch(event)
    }
    if(_.isEmpty(event)){
      setCategorySearch('')
    }
  },[categorySearch]);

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

  const [dataCategory, setDataCategrory] = useState([
    {
      id: '',
      cms: false,
      task: false,
      service_desk: false,
      name: '',
      code: '',
      description: '',
    },
  ]);
 const detailRequestType = useSelector(
    (state) => state.configTopic.dataDetailConfigurationTopic
  );
  const dataRequestDetail =  detailRequestType ? detailRequestType?.DATA : null;
  useEffect(() => {
    if (dataCategoryRequest && !_.isEmpty(detailRequestType)) {
      const data = dataCategoryRequest?.length > 0 ? dataCategoryRequest?.map((i) => {
        return {
          id: i.id,
          cms: i.cms ? true : false,
          task: i.task ? true : false,
          service_desk: i.service_desk ? true : false,
          name: i.name ? i.name : '',
          code: i.code ? i.code : '',
          description: i?.description ? i?.description : '',
        };
      }) : [];
      const dataSelected = _.uniqBy([...itemsCategorySelected,...dataRequestDetail?.category_ids],'id')
     
      const newArray = []
      data?.length > 0 && dataSelected?.length > 0 && data.map(item => {
          const currentIndex = dataSelected.findIndex(itemConvert => itemConvert?.id === item?.id)
          if(currentIndex === -1) {
            newArray.push(item)
          }
          else{
            dataSelected.map((dataConvert, index) => {
              if(currentIndex === index){
                newArray.push(dataConvert)
              }
            })
          }
      })
      const newData = data?.length > 0 && dataSelected?.length > 0 ? newArray : data?.length > 0 ? data : [] ;
      setDataCategrory(newData);

    }
  }, [dataCategoryRequest,detailRequestType]);

  const handleChooseRequest = (type, event, item) => {
    const currentData = [...dataCategory];
    const itemsSelected = [...itemsCategorySelected];
    const value = event.target.checked;

    const isExist = dataCategory.findIndex((category) => category.id === item?.id);
    if (type === 'cms') {
      currentData[isExist].cms = value;
    }
    if (type === 'task') {
      currentData[isExist].task = value;
    }
    if (type === 'service_desk') {
      currentData[isExist].service_desk = value;
    }
    const newData = _.unionBy(currentData.concat(itemsSelected),'id');
    setItemsCategorySelected(newData);
    setDataCategrory(currentData);
  };

  const handleChangeFilterWork =  React.useCallback((key, value) => {
    setIsLoadingCategory(true)
      if(key ==='page'){
        setPageCategory(value)
      }
      if(key === 'perPage'){
        setLimitCategory(value)
      }

  },[pageCategory,limitCategory])

  const handleChangeFilterWorkStage = (key, value) => {
    if(key==='page'){
      setPageAttribute(value);
    }
    if(key === 'perPage'){
      setLimitAttribute(value)
    }
  }

  const handleSelectRequest = (e, id, data) => {
    const defaultValue = {
      cms: false,
      task: false,
      service_desk: false,
    };

    const currentData = [...dataCategory];

    const value = e.target.checked;

    const position = dataCategory.findIndex((category) => category.id === id);

    if (!value) {
      currentData[position] = { ...currentData[position], ...defaultValue };
      setDataCategrory(currentData);
    }
  };

  useEffect(() =>{
    if(id){
      const payload = {
        login: userInfoAruze.login,
        params: {
            type_id: +id,
            limit: limitCategory,
            page: pageCategory,
        }
      }
      if(categorySearch){
        payload.params.keyword = categorySearch
      }
      getListCategoryWithType(payload)
    }
  },[id,pageCategory,limitCategory])

  const getListCategoryWithType = (data) => {
    setIsLoadingCategory(true)
    commonApi({
      data,
      key:'request.category',
      method:'get_ordered_list_for_request_type',
    })
    .then((response) => {
      const { DATA = [], RESULT ='' , STATUS_CODE = '' } = response?.data?.result
    
      if(RESULT === 'SUCCESS' && STATUS_CODE === '00'){
        const { records = [] , total_record = 0} = DATA
        handleDataListCategory(records,total_record)
      }else{
      toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy khi lấy danh sách loại công việc')
      }
    })
    .catch(error => {
      toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy khi lấy danh sách loại công việc')
      console.error(error,"error")
    }).finally(() => {
      setIsLoadingCategory(false)
    })
  }

  const handleDataListCategory = (data = [],total = 0) => {
    const listCategoryIds = data.map(i => i.id)
    const list = itemsCategorySelected.filter(i=>listCategoryIds.includes(i?.id))
    if(list?.length > 0 ){
      setDataCategoryRequest(list)
    }else{
      setDataCategoryRequest(data)
    }
    setTotalCategory(total)
  }

  useEffect(() => {
    if(id){
      const payload = {
          login: userInfoAruze?.login,
          params:{
            type_id:+id,
            limit:limitAttribute,
            page:pageAttribute,
          }
        }
        if(attributeSearch){
          payload.params.keyword = attributeSearch
        }
      getListOrderAttributes(payload)
    }
  },[id,pageAttribute,limitAttribute])
  // att
  const getListOrderAttributes = (data) => {
    setIsLoadingAttribute(true)
    commonApi({
      data,
      key:'bas.attribute',
      method:'get_ordered_list_for_request_type',
    })
    .then((response) => {
      const { DATA = [], RESULT ='' , STATUS_CODE = '' } = response?.data?.result
    
      if(RESULT === 'SUCCESS' && STATUS_CODE === '00'){
        const { records = [] , total_record = 0} = DATA
          setTotalAttributes(total_record)
          setListAttributes(records)
      }else{
      toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy khi lấy danh sách thuộc tính')
      }
    })
    .catch(error => {
      toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy khi lấy danh sách thuộc tính')
      console.error(error,"error")
    }).finally(() => {
      setIsLoadingAttribute(false)
    })
  }

  const handleSearchAttribute = (event) => {
    if(!_.isEmpty(event)){
      setPageAttribute(1)
      setAttributeSearch(event)
    }
    if(_.isEmpty(event)){
      setAttributeSearch('')
    }
  }

  const onClickSearchCategory = () => {
    const payload = {
      login: userInfoAruze.login,
      params: {
          type_id: +id,
          limit: limitCategory,
          page: pageCategory,
          keyword : categorySearch

      }
    }
    getListCategoryWithType(payload)
  }
  const onClickSearchAttribute = () => {
    const payload = {
      login: userInfoAruze?.login,
      params:{
        type_id:+id,
        limit:limitAttribute,
        page:pageCategory,
        keyword:attributeSearch
      }
    }
    getListOrderAttributes(payload)
  }
  return (
    <EditTopicComponent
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
      // isLoading={isLoading}
      defaultStage={defaultStage}
      stageFileds={stageFileds}
      setStageFileds={setStageFileds}
      getTypeWorkFlow={getTypeWorkFlow}
      categoryId={categoryId}
      serviceId={serviceId}
      serviceIds={serviceIds}
      typeId={typeId}
      //
      setSelectedCategory={setSelectedCategory}
      selectedCategory={selectedCategory}
      setSelectedAttributes={setSelectedAttributes}
      selectedAttributesTable={selectedAttributesTable}
      // action
      handleChooseRequest={handleChooseRequest}
      dataCategory={dataCategory}
      handleSelectRequest={handleSelectRequest}
      handleChangeFilterWork={handleChangeFilterWork}
      handleChangeFilterWorkStage={handleChangeFilterWorkStage}
      // category
      totalCategory={totalCategory}
      isLoadingCategory={isLoadingCategory}
      pageCategory={pageCategory}
      limitCategory={limitCategory}
      categorySearch={categorySearch}
      handleSearchCategory={handleSearchCategory}
      onClickSearchCategory={onClickSearchCategory}
      // att
      pageAttribute={pageAttribute}
      isLoadingAttribute={isLoadingAttribute}
      totalAttributes={totalAttributes}
      listAttributes={listAttributes}
      limitAttribute={limitAttribute}
      attributeSearch={attributeSearch}
      handleSearchAttribute={handleSearchAttribute}
      onClickSearchAttribute={onClickSearchAttribute}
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
});
const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(EditTopicContainer);
