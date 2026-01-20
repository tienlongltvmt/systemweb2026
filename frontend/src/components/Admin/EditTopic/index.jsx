import React, { useEffect, useState, memo, useRef } from 'react';
import IconButton from '@material-ui/core/IconButton';
import RemoveIcon from '@material-ui/icons/Remove';
import AddIcon from '@material-ui/icons/Add';
import StageComponent from './stage';
import useStyles from './styles';
import { toastFail } from '@commons/utils';
import TextField from '@material-ui/core/TextField';
import { Box, Grid, Tabs, Tab, Typography, Divider, FormGroup, FormControlLabel, Checkbox } from '@material-ui/core';
import * as topicAction from '@actions/configurationTopic';
import {
  PageComponent,
  SelectFieldDefault,
  LoadingHelper,
} from '@helpers/index';
import { useForm } from 'react-hook-form';
import { convertDateStringToLocal, convertDateToShow, getModelName } from '@constants/shared';
import * as _ from 'lodash';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as searchActions from '@actions/search';
import { convertDataListDescription ,convertTimeStampUTCToLocal} from '../../../constants/shared';
import { useHistory, useLocation } from 'react-router';
import DatePickerHelper from '@helpers/CommonDialog/TextFieldDatePicker';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import GroupButton from '@helpers/GroupButton';
import { TextFieldDefault } from '@helpers/index';
import CategoryComponent from './CategoryComponent';
import moment from 'moment';
import { PATH_ROUTE } from '@constants/pathRoute';
import TextareaAutosizeCustom from '@helpers/CommonDialog/TextFieldArea';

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

const listOptionAction = [
  {
    value: 'true',
    label: 'Hiệu lực',
  },
  {
    value: 'false',
    label: 'Hết hiệu lực',
  },
];

const EditTopicComponent = (props) => {
  const classes = useStyles();
  const {
    onClickSave,
    listService,
    onChangeService,
    dataItem,
    listNewAttribute,
    isLoading,
    onChangeTheme,
    dataDefault,
    onChangeCategory,
    listDepartment,
    listDepartmentByServiceId,
    handleChangeAssignDepartment,
    defaultStage,
    stageFileds,
    setStageFileds,
    getTypeWorkFlow,
    setSelectFields,
    selectFields,
    serviceId,
    serviceIds,
    typeId,
    detailConfiguration,
    setSelectedCategory,
    selectedCategory,
    setSelectedAttributes,
    selectedAttributesTable,
    handleChooseRequest,
    dataCategory,
    handleSelectRequest,
    handleChangeFilterWork,
    handleChangeFilterWorkStage,
    totalCategory,
    isLoadingCategory,
    pageCategory,
    limitCategory,
    pageAttribute,
    isLoadingAttribute,
    totalAttributes,
    listAttributes,
    categorySearch,
    handleSearchCategory,
    limitAttribute,
    attributeSearch,
    handleSearchAttribute,
    onClickSearchCategory,
    onClickSearchAttribute
  } = props;
  statusConfigTopic;

  var selectedAttributes = [];
  const { ButtonOutLine, ButtonAccept } = GroupButton;
  const itemRef = useRef();
  const location = useLocation();
  const { state } = location;
  const statusWork = useSelector((state) => state.work.status);
  const statusConfigTopic = useSelector((state) => state.configTopic.status);
  const loadingCreateWorkFlow = useSelector(
    (state) => state.workFlow.status.isLoadingCreateWorkflow
  );
  const dataSearch = useSelector((state) => state.search.dataSearch);
  const statusCreate = useSelector(
    (state) => state.workFlow.status.isCreateWorkFlow
  );
  const dataType = useSelector(
    (state) => state.configTopic.listConfigurationTopic
  );

  const detailRequestType = useSelector(
    (state) => state.configTopic.dataDetailConfigurationTopic
  );

  const dataSearchRequestTypeList  = useSelector((state) => state.configTopic.dataSearchRequestType);
  const statusSearch = useSelector((state) => state.search.status);
  const [currentData, setCurrentData] = useState(null);
  const [isSearching, setIsSearching] = React.useState(false);
  const history = useHistory();
  const [dataRequestType, setDataRequestType] = React.useState([]);
  const [dataActive, setDataActive] = useState({});
  const [tab, setTab] = React.useState(0);
  const [dataSearchType, setDataSearchType] = React.useState();
  const [isFund,setIsFund] = React.useState(false)
  const [isRootType,setIsRootType] = React.useState(false)
  const [isSecurity,setIsSecurity] = React.useState(false)
  const handleChangeTab = (event, newValue) => {
    setTab(newValue);
  };
  useEffect(() => {
    if (state && state?.item) return setCurrentData(state?.item);
  }, []);

  useEffect(() => {
    if (detailRequestType && dataType) {
      const data = detailRequestType.DATA;
      const dataTypeDetail = {
        id: data?.parent_id?.id ? data?.parent_id?.id : null,
        label: data?.parent_id?.name? data?.parent_id?.name : null,
        value: data?.parent_id?.id ? data?.parent_id?.id : null,
      };
      if (dataTypeDetail.id && dataTypeDetail.label && dataTypeDetail.value) {
        setValue('parent_code', dataTypeDetail);
      }
      setSelectedCategory(data.category_ids.map(item=>item.id));
      setSelectedAttributes(data.attribute_ids.map(item=>item.id));
    }
  }, [detailRequestType]);

  useEffect(() => {
    if (dataType && state) {
      const filterListType = dataType.filter(
        (item) => item.id !== state.item.id
      );
      setDataRequestType(filterListType);
    }
  }, [dataType, state]);

  useEffect(() => {
    if (currentData) {
      // confirm BA disabled select service
      // const convertServiceId = {
      //   id: currentData.service_ids.id,
      //   label: currentData?.service_ids?.code
      //     ? `[${currentData?.service_ids?.code}]-${currentData?.service_ids?.name}`
      //     : currentData?.service_ids?.name,
      //   value: currentData.service_ids.id,
      // };
      
      setValue('description',currentData?.description)
      setValue(
        'service_id',
        currentData?.service_ids.length > 0 ? currentData?.service_ids?.map(item => item.name).join(", ") : '',
        { shouldValidate: true }
      );
      setValue('code', currentData?.code, { shouldValidate: true });
      setValue('active_to', convertDateToShow(currentData.active_to));
      setValue('active_from', convertDateToShow(currentData.active_from));
      setValue('type_id', currentData?.name, { shouldValidate: true });
      const activeDetail =
        listOptionAction.find((e) => e.value === String(currentData?.active)) ||
        {};
      setValue('create_date', convertDateStringToLocal(currentData.create_date));
      setDataActive({ ...activeDetail });
      setValue('active', activeDetail, { shouldValidate: true });
      setValue('is_fund',currentData?.is_fund)
      setValue('key_topic',currentData?.key_topic)
      setValue('is_security',currentData?.protected || false)
      setIsFund(currentData?.is_fund)
      setIsRootType(currentData?.key_topic)
      setIsSecurity(currentData?.protected || false)
      const filed =
        Array.isArray(currentData?.atrributes) &&
        currentData?.atrributes.length > 0 &&
        currentData?.atrributes.map((attribute) => {
          return {
            attribute_id: {
              id: attribute?.id,
              label: attribute?.name,
              value: attribute?.id,
            },
            value_ids:
              Array.isArray(attribute?.values) && attribute?.values.length > 0
                ? attribute?.values.map((valueAttribute) => valueAttribute.id)
                : [],
          };
        });

      if (filed.length > 0) {
        setSelectFields(filed);

        filed.map((item, index) => {
          setValue(`optimize-${index}`, item?.attribute_id);
          setValue(`value-attribute-${index}`, item?.value_ids);
        });
      }
    }
  }, [currentData]);

  const [open, setOpen] = React.useState(false);

  const handleClose = () => {
    setOpen(false);
  };
  const listConvertDepartment =
    listDepartment && convertDataListDescription(listDepartment);

  const listConvertDepartmentByServiceId = !_.isEmpty(listDepartmentByServiceId)
    ? convertDataListDescription(listDepartmentByServiceId)
    : listConvertDepartment;

  const listConvertConfig = !_.isEmpty(listService)
    ? listService.map((item) => ({
        id: item.id,
        value: item.id,
        label: `${item.name}`,
      }))
    : [];

 
  const listConvertDataType =
    !_.isEmpty(dataRequestType) && dataRequestType?.length > 0
      ? dataRequestType.map((item) => ({
          id: item.id,
          value: item.id,
          label: `[${item.code}] - ${item.name}`,
        }))
      : [];
  const listConvertDataSearchType = 
  !_.isEmpty(dataSearchRequestTypeList) && dataSearchRequestTypeList.length  > 0 ?
  dataSearchRequestTypeList.map((item)=> {
    return{
      id:item.id,
      value:item.id,
      label:`[${item.code}] - ${item.name}`,
    }
  }):    listConvertDataType
  const listConvertDataSearchService =
    !_.isEmpty(dataSearch) && statusSearch.iSearchService
      ? dataSearch.map((item) => ({
          id: item.id,
          value: item.id,
          label: `${item.name}`,
        }))
      : listConvertConfig;
  const {
    formState: { errors },
    handleSubmit,
    control,
    reset,
    getValues,
    setValue,
  } = useForm({
    resolver: yupResolver(validate),
  });

  useEffect(() => {
    reset(dataItem);
  }, []);

  const { isCreateWork } = statusWork;
  useEffect(() => {
    if (!isLoading && isCreateWork) {
      reset(dataDefault);
    }
  }, [statusWork]);

  useEffect(() => {
    setValue('attributes', listNewAttribute);
  }, [listNewAttribute]);

  const handleChangeService = (data) => {
    setValue('parent_code', '');
    setValue('category_id', '');
    onChangeService(data);
  };
  const handleChangeTheme = (data) => {
    setValue('category_id', '');
    setSelectFields([{ attribute_id: '', value_ids: [] }]);
    onChangeTheme(data);
  };

  const userInfoAruze = getUserInfoAruze();
  const dispatch = useDispatch();
  let paramsSearchDefault = {
    login: userInfoAruze?.login,
    modelName: false,
    key_word: '',
    limit: 100,
    type_menu: 'cms',
  };
  const [searchKey, setSearchKey] = React.useState('');
  const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);

  React.useEffect(() => {
    if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
      const timeOutId = setTimeout(() => {
        dispatch(searchActions.search({ ...paramsSearch }));
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [searchKey]);

  const onChangeSearch = (params) => {
    const { fieldName, inputValue } = params;
    if (
      !_.isEmpty(String(params.inputValue)) &&
      !_.isEqual(_.trim(String(params.inputValue)), String(searchKey))
    ) {
      setIsSearching(true);
      let filterSearch = {
        ...paramsSearch,
        modelName: getModelName(params.fieldName),
        key_word: _.trim(params?.inputValue),
      };
      setParamsSearch({ ...filterSearch });
      if (params.fieldName === 'parent_code') {
        if (serviceIds && serviceIds.length > 0) {
          const payload = {
            login: userInfoAruze?.login,
            type_menu: 'cms',
            limit: 100,
            page: 1,
            service_ids: serviceIds,
            keyword: String(inputValue),
          };
          return setDataSearchType(payload);
        } else {
          return toastFail('Vui lòng chọn nhóm chức năng !');
        }
      }
      if (params.fieldName === 'category_id') {
        setParamsSearch({
          ...filterSearch,
          filter_domain_type: Number(getValues('type_id').value),
        });
      }
      setSearchKey(_.trim(String(params.inputValue)));
    }
    if (_.isEmpty(String(params.inputValue))) {
      setIsSearching(false);
      dispatch(searchActions.resetSearch());
      dispatch(topicAction.resetListTypeSearch())
    }
  };
  useEffect(() => {
    if (dataSearchType) {
      const timeOutId = setTimeout(() => {
      dispatch(topicAction.actionSearch(dataSearchType))  
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [dataSearchType]);
  useEffect(() => {
    const isSearch = statusSearch?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [statusSearch]);

  useEffect(() => {
    const isSearch = statusConfigTopic?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [statusConfigTopic]);

  const listConvertDataSearchDepartment =
    !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
      ? convertDataListDescription(dataSearch)
      : listConvertDepartment;

  const handleClickAssignDepartment = (data) => {
    handleChangeAssignDepartment(data);
    setValue('user_id', null);
  };

  const handleAddFields = () => {
    setSelectFields([...selectFields, { attribute_id: '', value_ids: [] }]);
  };

  const handleRemoveFields = (index) => {
    const values = [...selectFields];
    values.splice(index, 1);
    setSelectFields(values);
  };

  const listNewAttributeConvert =
    !_.isEmpty(listNewAttribute) && listNewAttribute?.length > 0
      ? listNewAttribute.map((item) => {
          return {
            id: item.attribute_id,
            value: item.attribute_id,
            label: item.attribute,
          };
        })
      : [];
  const convertAttribute =
    !_.isEmpty(listNewAttribute) &&
    listNewAttribute
      .map((ele) => {
        return ele.attribute_value;
      })[0]
      .map((item) => {
        return {
          label: item?.attribute_value,
          title: item?.attribute_value,
          id: item?.attribute_value_id,
        };
      });

  const handleChangeAttributeIDSelect = (index, value) => {
    const selected = [...selectFields];

    selected[index].attribute_id = value;
    selected[index].value_ids = [];
    setSelectFields(selected);
  };
  const handleChangeAttributeSelect = (index, event) => {
    const {
      target: { value },
    } = event;

    const selected = [...selectFields];
    if (value[0] === 'all') {
      return;
    }
    selected[index].value_ids = value ? value.map((item) => item) : [];

    setSelectFields(selected);
  };
  useEffect(() => {
    if (statusCreate == true) {
      history.push({ pathname: PATH_ROUTE.workFlowDeclaration });
    }
  }, [statusCreate]);

  const styleCustom = {
    button: {
      background: 'rgb(255, 194, 14)',
    },
    title: {
      color: '#ffffff',
    },
  };
  const styleCustomOutline = {
    button: {
      paddingRight: 4,
    },
  };
  const renderGroupButton = () => {
    return (
      <>
        <ButtonOutLine
          title="Hủy"
          styleCustom={styleCustomOutline}
          onClick={() => history.push({
            pathname: PATH_ROUTE.configurationTopic,
            state: state.filterWork ,
           
          })}
        />
        <ButtonAccept
          title={state ? 'Lưu' : 'Tạo Mới'}
          styleCustom={styleCustom}
          type="submit"
        />
      </>
    );
  };
  const onChangeCheckBoxAll = (event, index, item) => {
    itemRef.current.scrollIntoView();

    let currentSelect = [...selectFields];
    if (event.target.checked) {
      currentSelect[index].value_ids = item.map((n) => n.id);
    } else {
      currentSelect[index].value_ids = [];
    }
    setSelectFields(currentSelect);
  };

  selectedAttributes =
    selectFields.length &&
    _.uniqBy(
      selectFields.map((att) => att.attribute_id),
      'id'
    );

  const handleChooseOptions = (key, value) => {
    if (value?.value === 'true') {
      setValue('active_to', '30-12-9999', { shouldValidate: true });
    } else {
      setValue('active_to', moment(new Date().now).subtract(1, 'days').format('DD/MM/YYYY'), {
        shouldValidate: true,
      });
    }
    setDataActive(value ? value : null);
  };

  useEffect(() => {
    if (statusConfigTopic.isUpdateRequestType) {
      history.push({
        pathname: PATH_ROUTE.configurationTopic,
        state: state.filterWork ,
       
      })
      statusConfigTopic.isUpdateRequestType = false
    }
  }, [statusConfigTopic]);

  const onChangeFund = (event) =>{
  const value = event.target.checked
  setIsFund(value)
  setValue('is_fund',value)
  }
  
  const onChangeRootType = (event) =>{
  const value = event.target.checked
  setIsRootType(value)
  setValue('key_topic',value)
  }

  const onChangeSecurity = (event) => {
    const value = event.target.checked
    setIsSecurity(value)
    setValue('is_security',value)
  }

  return (
    <PageComponent
      showAll
      showFotter={false}
      onClickSave={onClickSave}
      handleSubmit={handleSubmit}
    >
      <Box style={{ backgroundColor: '#ffffff', padding: '8px 16px', borderRadius: '10px' }}>
      <Typography className={classes.headerSearchTitle}>
        Chỉnh sửa chức năng nhiệm vụ
      </Typography>
      <div style={{ marginBottom: 23 }}>
        <div className={classes.tabStyles}>
          <Tabs
            value={tab}
            onChange={handleChangeTab}
            indicatorColor="primary"
            textColor="primary"
            className={classes.TabsStyles}
          >
            <Tab
              label="Thông tin chung"
              keyTab={0}
              className={classes.buttonTabStyles}
            />
            <Tab
              label="Thuộc tính"
              keyTab={1}
              className={classes.buttonTabStyles}
            />
            <Tab
              label="Loại công việc"
              keyTab={2}
              className={classes.buttonTabStyles}
            />
          </Tabs>
        </div>
        <Divider />
      </div>
      {/* <LoadingHelper
        onCloseDialog={handleClose}
        openDialog={statusConfigTopic.isLoading}
      /> */}
      {tab === 0 ? (
        <>
          <Box className={classes.containerBox}>
            <Grid item container className={classes.listBoxFirst}>
              <Grid md={5} xs={12}>
                <Box className={classes.boxTextFiled}>
                  <TextFieldDefault
                    require
                    title="Mã chức năng nhiệm vụ"
                    control={control}
                    name="code"
                    placeholder="Mã chức năng nhiệm vụ"
                    readOnly={true}
                    error={_.get(errors, 'code', '')}
                    disabled={true}
                    textDefault={getValues('code')}
                    requireSignal
                  />
                </Box>
              </Grid>
              <Grid md={5} xs={12}>
                <Box className={classes.boxTextFiled}>
                  <TextFieldDefault
                    require
                    title="Tên chức năng nhiệm vụ"
                    control={control}
                    name="type_id"
                    placeholder="Tên chức năng nhiệm vụ"
                    error={_.get(errors, 'type_id', '')}
                    textDefault={getValues('type_id')}
                    requireSignal
                    handleOnChange={()=>{}}
                  />
                </Box>
              </Grid>
              <Grid md={5} xs={12} className={classes.gridSerivce}>
                <Box className={classes.boxMargin}>
                  <TextFieldDefault
                    require
                    title="Nhóm chức năng"
                    control={control}
                    name="service_id"
                    readOnly={true}
                    error={_.get(errors, 'service_id', '')}
                    textDefault={getValues('service_id')}
                    requireSignal
                    disabled={true}
                  />

                  {/*  comment code select --> input  */}
                  {/* <SelectFieldDefault
                    require
                    isNoLabel={false}
                    placeholder="Chọn nhóm chức năng"
                    handleChange={handleChangeService}
                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                    readOnly={true}
                    isDisable={true}
                    control={control}
                    dataOption={listConvertDataSearchService}
                    defaultValue={currentData?.service?.id}
                    isSearching={isSearching}
                    label="Nhóm chức năng"
                    name="service_id"
                    error={_.get(errors, 'service_id', '')}
                  /> */}
                </Box>
              </Grid>
              <Grid md={5} xs={12}>
                <Box className={classes.boxMargin}>
                  <SelectFieldDefault
                    isNoLabel={false}
                    placeholder="Chọn chức năng nhiệm vụ"
                    handleChange={handleChangeTheme}
                    readOnly={serviceId === '' ? true : false}
                    control={control}
                    dataOption={listConvertDataSearchType}
                    isSearching={isSearching}
                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                    label="Chức năng nhiệm vụ cha"
                    name="parent_code"
                    styleLabel={{marginBottom: 12}}
                  />
                </Box>
              </Grid>
              <Grid md={5} xs={12}>
                <Box className={classes.boxMargin}>
                  <DatePickerHelper
                    title="Hiệu lực từ"
                    placeholder="Từ ngày"
                    control={control}
                    name="active_from"
                    customPosition="top"
                    // minDate={new Date()}
                    disabled={true}
                    FormatDateConfig="DD/MM/YYYY"
                    defaultValue={getValues('active_from')}
                    styleTitle={{marginBottom: 12}}
                  />
                </Box>
              </Grid>
              <Grid md={5} xs={12}>
                <Box className={classes.boxMargin}>
                  <DatePickerHelper
                    title="Hiệu lực đến"
                    placeholder="Đến ngày"
                    control={control}
                    name="active_to"
                    customPosition="top"
                    // minDate={new Date()}
                    disabled={true}
                    FormatDateConfig="DD/MM/YYYY"
                    defaultValue={getValues('active_to')}
                    styleTitle={{marginBottom: 12}}
                  />
                </Box>
              </Grid>
              <Grid md={5} xs={12}>
                <Box className={classes.boxMargin}>
                  <SelectFieldDefault
                    require
                    name={'active'}
                    label="Trạng thái"
                    control={control}
                    placeholder="Trạng thái"
                    dataOption={listOptionAction || []}
                    handleChange={(event) =>
                      handleChooseOptions('active', event)
                    }
                    defaultValue={dataActive}
                    styleLabel={{marginBottom: 12}}
                  />
                </Box>
              </Grid>
              <Grid md={5} xs={12}>
                <Box className={classes.boxMargin}>
                  <DatePickerHelper
                    title="Ngày tạo mới"
                    control={control}
                    name="create_date"
                    customPosition="bottom"
                    selectTimeStamp
                    minDate={new Date()}
                    FormatDateConfig="DD/MM/YYYY hh:mm"
                    disabled={true}
                    defaultValue={getValues('create_date')}
                    styleTitle={{marginBottom: 12}}
                  />
                </Box>
              </Grid>
              <Box className={classes.boxDescription}>
                  <TextareaAutosizeCustom
                    // require
                    title="Mô tả"
                    isNoLabel={false}
                    idError="description"
                    placeholder="Điền mô tả "
                    control={control}
                    multiline
                    rows={5}
                    name="description"
                    // error={_.get(errors, 'description', '')}
                  />
              </Box>
              <Grid md={12} xs={12}>
                  <FormGroup>
                    <FormControlLabel  onChange={(e) => onChangeFund(e)} control={<Checkbox/>} name="is_fund" label="Có ngân sách" checked={isFund}/>
                  </FormGroup>
              </Grid>
              <Grid md={12} xs={12}>
                  <FormGroup>
                    <FormControlLabel  onChange={(e) => onChangeRootType(e)} control={<Checkbox/>} name="key_topic" label="Chức năng nhiệm vụ trọng tâm" checked={isRootType}/>
                  </FormGroup>
              </Grid>
              <Grid md={12} xs={12}>
                  <FormGroup>
                    <FormControlLabel  onChange={(e) => onChangeSecurity(e)} control={<Checkbox/>} name="is_security" label="Dành cho hồ sơ mật" checked={isSecurity}/>
                  </FormGroup>
              </Grid>
            </Grid>
          </Box>
        </>
      ) : tab === 1 ? (
        <>
          <StageComponent
            setSelectedAttributes={setSelectedAttributes}
            selectedAttributesTable={selectedAttributesTable}
            currentData={currentData}
            handleChangeFilterWorkStage={handleChangeFilterWorkStage}
            pageAttribute={pageAttribute}
            isLoadingAttribute={isLoadingAttribute}
            totalAttributes={totalAttributes}
            listAttributes={listAttributes}
            attributeSearch={attributeSearch}
            handleSearchAttribute={handleSearchAttribute}
            limitAttribute={limitAttribute}
            onClickSearchAttribute={onClickSearchAttribute}
          />
        </>
      ) : (
        <CategoryComponent
          setSelectedCategory={setSelectedCategory}
          selectedCategory={selectedCategory}
          currentData={currentData}
          handleChooseRequest={handleChooseRequest}
          dataCategory={dataCategory}
          handleSelectRequest={handleSelectRequest}
          handleChangeFilterWork={handleChangeFilterWork}
          totalCategory={totalCategory}
          isLoadingCategory={isLoadingCategory}
          pageCategory={pageCategory}
          limitCategory={limitCategory}
          handleSearchCategory={handleSearchCategory}
          categorySearch={categorySearch}
          onClickSearchCategory={onClickSearchCategory}
        />
      )}
      <Box
        style={{
          width: '83%',
          marginTop: 32,
          textAlign: 'center',
          height: 40,
          display: 'flex',
          justifyContent: 'center',
          gap: '12px',
        }}
      >
        {renderGroupButton()}
      </Box>
      </Box>
    </PageComponent>
  );
};

export default memo(EditTopicComponent);
