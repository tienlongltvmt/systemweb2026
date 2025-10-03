import React, { useEffect, useState, memo, useRef } from 'react';
import IconButton from '@material-ui/core/IconButton';
import RemoveIcon from '@material-ui/icons/Remove';
import AddIcon from '@material-ui/icons/Add';
import useStyles from './styles';
import { toastFail } from '@commons/utils';
import ListItemText from '@mui/material/ListItemText';
import Checkbox from '@mui/material/Checkbox';

import { Box, Grid, Tabs, Tab, Typography, Divider } from '@material-ui/core';
import {
  PageComponent,
  SelectFieldDefault,
  LoadingHelper,
  DatePickerHelper,
  TextFieldDefault,
} from '@helpers/index';
import { useForm } from 'react-hook-form';
import { convertDateStringToLocal, getModelName } from '@constants/shared';
import * as _ from 'lodash';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { useSelector, useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as searchActions from '@actions/search';
import {
  convertDataListDescription,
  convertDataList,
} from '../../../constants/shared';
import { useHistory, useLocation } from 'react-router';
import NumericInputField from '@helpers/CommonDialog/NumericInput';
import GroupButton from '@helpers/GroupButton';
import moment from 'moment';
import * as assginCodeAction from '@actions/assignCode';

import FormGroup from '@mui/material/FormGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import { PATH_ROUTE } from '@constants/pathRoute';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';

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

const debouncedSearch = _.debounce((searchParams, callback) => {
  if (!searchParams || !callback) return;
  try {
    callback(searchParams);
  } catch (error) {
    console.error('Search error:', error);
  }
}, 300, { leading: false, trailing: true });

const EditMapping = (props) => {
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
    getTypeWorkFlow,
    setSelectFields,
    selectFields,
    serviceId,
    typeId,
    setIsChecked,
    isChecked,
  } = props;
  const userInfoAruze = getUserInfoAruze();
  const { date_format } = userInfoAruze.format_lang 
  var selectedAttributes = [];
  const { ButtonOutLine, ButtonAccept } = GroupButton;
  const itemRef = useRef();
  const location = useLocation();
  const { state } = location;
  const dataListCode = useSelector((state) => state?.assignCode?.listCode);

  const statusAssignCode = useSelector((state) => state?.assignCode?.status);
  const statusUpdate = useSelector(
    (state) => state.mapping.status
  );

  const isLoadingUpdateMapping = useSelector(
    (state) => state.mapping.status.isLoading
  );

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
  const dataCategoryRequest = useSelector(
    (state) => state.workFlow.listCategoryVersion2
  );
  const statusSearch = useSelector((state) => state.search.status);
  const [currentData, setCurrentData] = useState(null);
  const [isSearching, setIsSearching] = React.useState(false);
  const history = useHistory();
  const [dataSearchType, setDataSearchType] = React.useState();
  const [dataActive, setDataActive] = useState({});
  const [dataSearchListCode, setDataSearchListCode] = useState(null);
  const dataSearchCodeApi = useSelector(
    (state) => state.assignCode.dataSearchCode
  );
  const [isSearchingCode, setIsSearchingCode] = useState(false);

  const [listAssignCode, setListAssignCode] = useState([]);
  //  search mã giao việc

  useEffect(() => {
    if (!statusAssignCode.isLoadingSearch) {
      setIsSearchingCode(false);
    }
  }, [statusAssignCode]);

  const getAssignRuleCode = (value) => {
    setIsSearchingCode(true)
    const codeParam = {
        login: userInfoAruze.login,
        filter_condition: {
            department_id: value ? value.id : undefined
        },
        page: 1,
        limit: 100
    }
    axiosBodyToAPI('POST', `${API_END_POINT}/v2/assignment_rule_codes/list`, codeParam).then(res => {
        if(res?.data?.result?.RESULT === 'SUCCESS') {
            const data = res?.data?.result?.DATA || [];
            const convertData = data.map(val => {
                const code = {
                  id: val.id,
                  value: val.id,
                  label: `[${val.code}] - ${val?.employee?.name}==${val?.employee?.email}`
                }
                return code;
            });
            setListAssignCode(convertData);
        }
    }).catch(err => console.log(err))
    .finally(() => {
      setIsSearchingCode(false)
    })
}

  useEffect(() => {
    if (dataSearchListCode) {
      const timeOutId = setTimeout(() => {
        dispatch(assginCodeAction.searchListCodeAction(dataSearchListCode));
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [dataSearchListCode]);

  const handleSearchCode = (params) => {
    if (
      !_.isEmpty(String(params.inputValue)) &&
      !_.isEqual(_.trim(String(params.inputValue)))
    ) {
      setIsSearchingCode(true);
      const { inputValue } = params;
      const payload = {
        login: userInfoAruze.login,
        filter_condition: {
          active: true,
          keyword: inputValue ? String(inputValue) : '',
          department_id: getValues('assign_department_id') ? getValues('assign_department_id').value : undefined
        },
        limit: 100,
        page: 1,
      };
      if(getValues('assign_department_id')){
        setDataSearchListCode(payload);
      }else{
        setIsSearchingCode(false);
      }
    }
    if (_.isEmpty(String(params.inputValue))) {
      setIsSearchingCode(false);
      setDataSearchListCode(null);
      dispatch(assginCodeAction.actionRestSearchCode());
    }
  };

  useEffect(() => {
    if (state && state?.item) {
      setCurrentData(state?.item);
    }
  }, []);

  useEffect(() => {
    if (currentData) {
      setIsChecked(currentData.admin)
      const convertDepartment = {
        id: currentData.department.id,
        label: currentData?.department?.code
          ? `[${currentData?.department?.code}]-${currentData?.department?.name}`
          : currentData?.department?.name,
        value: currentData.department.id,
      };
      const convertType = {
        id: currentData.request_type.id,
        label: currentData?.request_type?.code
          ? `[${currentData?.request_type?.code}]-${currentData?.request_type?.name}`
          : currentData?.department?.name,
        value: currentData.request_type.id,
      };
      const convertCateogry = {
        id: currentData?.request_category?.id,
        label: currentData?.request_category?.code
          ? `[${currentData?.request_category?.code}]-${currentData?.request_category?.name}`
          : currentData?.department?.name,
        value: currentData?.request_category?.id,
      };
      const convertAssignmentCode = {
        id: currentData.assignment_code.id,
        label: `[${currentData.assignment_code.code}] - ${currentData.assignment_code?.employee_name || ''}==${currentData.assignment_code?.employee_email}`,
        value: currentData.assignment_code.id,
      };
      if (
        convertAssignmentCode.id &&
        convertAssignmentCode.value &&
        convertAssignmentCode.label
      ) {
        setValue('assignment_code', convertAssignmentCode);
      }
      setValue(
        'type_id',
        currentData?.request_type?.code
          ? `[${currentData?.request_type?.code}]-${currentData?.request_type?.name}`
          : ''
      );
      setValue(
        'category_id',
        currentData?.request_category?.code
          ? `[${currentData?.request_category?.code}]-${currentData?.request_category?.name}`
          : currentData?.department?.name
      );
      setValue('assign_department_id', convertDepartment, {
        shouldValidate: true,
      });
      getAssignRuleCode(convertDepartment)
      setValue(
        'sla_normal',
        currentData?.sla_normal ? currentData?.sla_normal : null
      );
      setValue(
        'sla_emergency',
        currentData?.sla_emergency ? currentData?.sla_emergency : null
      );
      
      setValue(
        'active_to',
        currentData?.active_to ? moment(currentData.active_to).format(date_format) : null
      );
      setValue(
        'active_from',
        currentData?.active_from ? moment(currentData.active_from).format(date_format) : null
      );

      if (currentData?.create_date) {
        setValue('create_date', convertDateStringToLocal(currentData?.create_date));
      }

      const groupedAttributes = _.groupBy(currentData.attributes, 'attr_code');

      const activeDetail =
        listOptionAction.find((e) => e.value === String(currentData?.active)) ||
        {};
      setDataActive({ ...activeDetail });
      setValue('active', activeDetail);
      const filed =
        Object.entries(groupedAttributes).map(([attrCode, attrGroup]) => {
          const first = attrGroup[0];
          return {
            attribute_id: {
              id: +first.attr_code,
              label: `[${first.attr_code}] - ${first.attr_name}`,
              value: first.attr_code,
            },
            value_ids: attrGroup.map((attr) => ({
              id: +attr.id,
              label: `[${attr.attr_value_code}] - ${attr.attr_value_name}`,
              value: +attr.id,
            }))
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
  // const listConvertCode =
  // listAssignCode &&
  //   Array.isArray(listAssignCode) &&
  //   listAssignCode.length > 0
  //     ? listAssignCode.map((item) => {
  //         return {
  //           id: item.id,
  //           value: item.id,
  //           label: `[${item.code}] - ${item?.employee?.name}==${item?.employee?.email}`
  //         };
  //       })
  //     : [];
  const listConvertCodeSearch =
       dataSearchListCode && dataSearchCodeApi?.DATA && dataSearchCodeApi?.DATA?.length > 0
      ? dataSearchCodeApi?.DATA.map((item) => {
          return {
            id: item.id,
            label: `[${item.code}] - ${item?.employee?.name}==${item?.employee?.email}`,
            value: item.id,
          };
        })
      : listAssignCode;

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

  const listConvertDataCategoryRequest =
    !_.isEmpty(dataCategoryRequest) && dataCategoryRequest.DATA?.length > 0
      ? dataCategoryRequest.DATA.map((item) => ({
          id: item.id,
          value: item.id,
          label: `[${item.code}] - ${item.name}`,
        }))
      : [];

  const listConvertDataType =
    !_.isEmpty(dataType) && dataType?.length > 0
      ? dataType.map((item) => ({
          id: item.id,
          value: item.id,
          label: `[${item.code}] - ${item.name}`,
        }))
      : [];
  const listConvertDataSearchService =
    !_.isEmpty(dataSearch) && statusSearch.iSearchService
      ? dataSearch.map((item) => ({
          id: item.id,
          value: item.id,
          label: `${item.name}`,
        }))
      : listConvertConfig;
  const listConvertDataSearchCategoryRequest =
    !_.isEmpty(dataSearch) && statusSearch.iSearchCategory
      ? dataSearch.map((item) => ({
          id: item.id,
          value: item.id,
          label: `[${item.code}] - ${item.name}`,
        }))
      : listConvertDataCategoryRequest;

  const {
    formState: { errors },
    handleSubmit,
    control,
    reset,
    getValues,
    setValue,
    clearErrors,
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
    setValue('type_id', '');
    setValue('category_id', '');
    onChangeService(data);
  };
  const handleChangeTheme = (data) => {
    setValue('category_id', '');
    setSelectFields([{ attribute_id: '', value_ids: [] }]);
    onChangeTheme(data);
  };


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
    
    debouncedSearch.cancel();

    if (_.isEmpty(String(params.inputValue))) {
      setIsSearching(false);
      dispatch(searchActions.resetSearch());
      return;
    }

    if (!_.isEqual(_.trim(String(params.inputValue)), String(searchKey))) {
      setIsSearching(true);
      let filterSearch = {
        ...paramsSearch,
        modelName: getModelName(params.fieldName),
        key_word: _.trim(params?.inputValue),
      };

      try {
        debouncedSearch(params, () => {
          setParamsSearch({ ...filterSearch });
          
          if (params.fieldName === 'type_id') {
            const payload = {
              login: userInfoAruze?.login,
              type_menu: 'cms',
              limit: 100,
              page: 1,
              service_ids: [serviceId],
              keyword: String(inputValue),
            };
            setDataSearchType(payload);
            return;
          }
          
          if (params.fieldName === 'category_id') {
            setParamsSearch({
              ...filterSearch,
              filter_domain_type: Number(getValues('type_id').value),
            });
          }
          
          setSearchKey(_.trim(String(params.inputValue)));
        });
      } catch (error) {
        console.error('Search error:', error);
        setIsSearching(false);
      }
    }
  };

  useEffect(() => {
    if (dataSearchType) {
      const timeOutId = setTimeout(() => {
        try {
          getTypeWorkFlow(dataSearchType);
        } catch (error) {
          console.error('getTypeWorkFlow error:', error);
          setIsSearching(false);
        }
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



  const listConvertDataSearchDepartment = React.useMemo(() => {
      const hasNoCodeInList = dataSearch.some(item => !listDepartmentByServiceId.some(department => department.data.code === item.data.code));
      if (hasNoCodeInList) {
        return convertDataListDescription(dataSearch);
      }
    
    if (!_.isEmpty(listDepartmentByServiceId)) {
      return convertDataListDescription(listDepartmentByServiceId);
    }

    return listConvertDepartment;
  }, [
    isSearching,
    dataSearch,
  ]);

  const handleClickAssignDepartment = (data) => {
    handleChangeAssignDepartment(data);
    setValue('user_id', null);
    if(!data) {
      setValue('assignment_code', '');
      setListAssignCode([]);
    }else{
      getAssignRuleCode(data);
      setValue('assignment_code', '');
    }
  };

  const handleAddFields = () => {
    const values = [...selectFields ]
    values.push({ attribute_id: '', value_ids: [] })
    setSelectFields(values);
    values.map((item, index) => {
      setValue(`optimize-${index}`, item?.attribute_id);
      setValue(`value-attribute-${index}`, item?.value_ids);
    });
  };

  const handleRemoveFields = (index) => {
    const values = [...selectFields];
    values.splice(index, 1);
    setSelectFields(values);
    values.map((item, index) => {
      setValue(`optimize-${index}`, item?.attribute_id);
      setValue(`value-attribute-${index}`, item?.value_ids);
    });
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
    selected.map((item, index) => {
      setValue(`optimize-${index}`, item?.attribute_id);
      setValue(`value-attribute-${index}`, item?.value_ids);
    });
  };
  const handleChangeAttributeSelect = (index, event) => {

    const selected = [...selectFields];
    selected[index].value_ids = Array.isArray(event) ? event : [];

    setSelectFields(selected);
    selected.map((item, index) => {
      setValue(`optimize-${index}`, item?.attribute_id);
      setValue(`value-attribute-${index}`, item?.value_ids);
    });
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
          title="Hủy bỏ"
          styleCustom={styleCustomOutline}
          onClick={() => history.push({
            pathname: PATH_ROUTE.mapping,
            state: state.filterWork,
          }
            )}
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
    if(key === 'active'){
      if (value?.value === 'true') {
        setValue('active_to', '30/12/9999', { shouldValidate: true });
      } else {
        setValue('active_to', moment(new Date().now).subtract(1, 'days').format('DD/MM/YYYY'), {
          shouldValidate: true,
        });
      }
    }
    setDataActive(value ? value : null);
  };

  useEffect(() => {
    if (statusUpdate.isUpdateActive === true) {
      history.push({ pathname:  PATH_ROUTE.mapping, state: state.filterWork });
      statusUpdate.isUpdateActive = false;
    }
  }, [statusUpdate]);

  const handleChangeCheckBox = (event) =>{
    setIsChecked(event.target.checked);
  }

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, []);

  return (
    <PageComponent
      showAll
      onClickSave={onClickSave}
      handleSubmit={handleSubmit}
    >
      <Box style={{ backgroundColor: '#ffffff', padding: '8px 16px', borderRadius: '10px' }}>
      <Typography className={classes.headerSearchTitle}>
        Thay đổi quy tắc giao việc
      </Typography>
      <LoadingHelper
        onCloseDialog={handleClose}
        openDialog={isLoadingUpdateMapping}
      />
      <>
        <Box className={classes.containerBox}>
          <Grid item container className={classes.listBoxFirst}>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <TextFieldDefault
                  require
                  title="Chức năng nhiệm vụ"
                  control={control}
                  name="type_id"
                  readOnly={true}
                  error={_.get(errors, 'type_id', '')}
                  textDefault={getValues('type_id')}
                  requireSignal
                  disabled={true}
                />
                {/* <SelectFieldDefault
                  require
                  isNoLabel={false}
                  placeholder="Chọn chức năng nhiệm vụ"
                  handleChange={handleChangeTheme}
                  control={control}
                  dataOption={listConvertDataType}
                  isSearching={isSearching}
                  onChangeSearch={_.debounce(onChangeSearch, 100)}
                  label="Chức năng nhiệm vụ"
                  name="type_id"
                  error={_.get(errors, 'type_id', '')}
                  isDis
                /> */}
              </Box>
            </Grid>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <TextFieldDefault
                  title="Loại công việc"
                  control={control}
                  name="category_id"
                  textDefault={getValues('category_id')}
                  readOnly={true}
                  disabled={true}
                />
                {/* <SelectFieldDefault
                  require
                  isNoLabel={false}
                  control={control}
                  handleChange={onChangeCategory}
                  isSearching={isSearching}
                  readOnly={typeId === '' ? true : false}
                  onChangeSearch={_.debounce(onChangeSearch, 100)}
                  dataOption={
                    isSearching ? [] : listConvertDataSearchCategoryRequest
                  }
                  label="Loại công việc"
                  placeholder="Chọn loại công việc"
                  name="category_id"
                  error={_.get(errors, 'category_id', '')}
                /> */}
              </Box>
            </Grid>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <SelectFieldDefault
                  isNoLabel={false}
                  require
                  handleChange={handleClickAssignDepartment}
                  control={control}
                  dataOption={listConvertDataSearchDepartment}
                  isSearching={isSearching}
                  onChangeSearch={onChangeSearch}
                  label="Đơn vị"
                  placeholder="Đơn vị"
                  name="assign_department_id"
                  error={_.get(errors, 'assign_department_id', '')}
                />
              </Box>
            </Grid>
            <Grid md={5} xs={12}>
              <Box className={classes.boxMargin}>
                <SelectFieldDefault
                  name={'assignment_code'}
                  label="Mã giao việc"
                  control={control}
                  placeholder="Chọn mã giao việc"
                  dataOption={listConvertCodeSearch}
                  isSearching={isSearchingCode}
                  onChangeSearch={handleSearchCode}
                  handleChange={(event) => handleChooseOptions('assignment_code', event)}
                  defaultValue={dataActive}
                  error={_.get(errors, 'assignment_code', '')}
                  require
                />
              </Box>
            </Grid>
            <Grid md={5} xs={12} className={classes.gridDate}>
              <Box className={classes.boxMargin}>
                <DatePickerHelper
                  title="Từ Ngày"
                  placeholder="Đến Ngày"
                  control={control}
                  name="active_from"
                  customPosition="bottom"
                  minDate={new Date()}
                  disabled={true}
                  FormatDateConfig={date_format}
                  defaultValue={getValues('active_from')}
                />
              </Box>
            </Grid>
            <Grid md={5} xs={12} className={classes.gridDate}>
              <Box className={classes.boxMargin}>
                <DatePickerHelper
                  title="Đến Ngày"
                  placeholder="Đến Ngày"
                  control={control}
                  name="active_to"
                  customPosition="bottom"
                  selectTimeStamp
                  minDate={new Date()}
                  FormatDateConfig={date_format}
                  disabled={true}
                  defaultValue={getValues('active_to')}
                />
              </Box>
            </Grid>
            <Grid item container className={classes.listBoxFirst}>
              <Grid md={5} xs={12}>
                <Box className={classes.boxMargin}>
                  <TextFieldDefault
                    isNoLabel={false}
                    title="SLA thường"
                    control={control}
                    type="number"
                    placeholder="Nhập SLA thường"
                    name="sla_normal"
                    error={_.get(errors, 'sla_normal', '')}
                    require
                    isTel={true}
                    handleOnChange={()=>{
                      clearErrors('sla_emergency')
                    }}
                    textDefault={getValues('sla_normal')}
                  />
                </Box>
              </Grid>
              <Grid md={5} xs={12}>
                <Box className={classes.boxMargin}>
                  <TextFieldDefault
                    isNoLabel={false}
                    title="SLA khẩn"
                    control={control}
                    type="number"
                    placeholder="Nhập SLA khẩn"
                    name="sla_emergency"
                    error={_.get(errors, 'sla_emergency', '')}
                    require
                    isTel={true}
                    handleOnChange={()=>{
                      clearErrors('sla_normal')
                    }}
                    textDefault={getValues('sla_emergency')}
                  />
                </Box>
              </Grid>
          
            </Grid>
            <div style={{ width: '100%', display: 'flex', gap: 12 }}>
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
                    error={_.get(errors, 'active', '')}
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
                    disabled={true}
                    defaultValue={getValues('create_date')}
                  />
                </Box>
              </Grid>
            </div>
          
            {/* mảng select dynamic */}
            {selectFields.map((selectField, index) => {
              const isSelectDisabled =
                !selectField.attribute_id || selectField.attribute_id.id === ''
                  ? true
                  : false;

              const dynamicAttributeOption = (() => {
                if (!selectField?.attribute_id || _.isEmpty(listNewAttribute)) return [];

                const code = selectField?.attribute_id?.value;
                const matchedAttr = listNewAttribute.find(
                  (item) => String(item.attribute_id) === String(code) || String(item.attribute_code) === String(code)
                );

                if (!matchedAttr || !Array.isArray(matchedAttr.attribute_value)) return [];

                return matchedAttr.attribute_value.map((item) => ({
                  label: item?.attribute_value,
                  value: item?.attribute_value_id,
                  id: item?.attribute_value_id,
                }));
              })();
              var listConvertAttr = [];
              for (var i = 0; i < listNewAttributeConvert.length; i++) {
                if (
                  selectedAttributes
                    .map((e) => e?.label)
                    .indexOf(listNewAttributeConvert[i].label) === -1
                ) {
                  listConvertAttr.push(listNewAttributeConvert[i]);
                }
              }
              return (
                <>
                  <Grid
                    key={`selectField.id ${index}`}
                    item
                    container
                    className={classes.listBoxFirst}
                  >
                    <Grid md={5} xs={12} style={{ padding: 4 }}>
                      <SelectFieldDefault
                        isNoLabel={false}
                        handleChange={(event) =>
                          handleChangeAttributeIDSelect(index, event)
                        }
                        control={control}
                        dataOption={isSearching ? [] : listConvertAttr}
                        isSearching={isSearching}
                        //  onChangeSearch={_.debounce(onChangeSearch, 100)}
                        defaultValue={!_.isEmpty(selectField?.attribute_id)}
                        label="Tên thuộc tính"
                        placeholder="Tên thuộc tính"
                        name={`optimize-${index}`}
                      />
                    </Grid>
                    <Grid md={5} xs={12} style={{ padding: 4 }}>
                      <SelectFieldDefault
                        isNoLabel={false}
                        handleChange={(event) =>
                          handleChangeAttributeSelect(index, event)
                        }
                        control={control}
                        isMulti={true}
                        dataOption={dynamicAttributeOption}
                        defaultValue={selectField?.value_ids || []}
                        label="Giá trị thuộc tính"
                        placeholder="Giá trị thuộc tính"
                        name={`value-attribute-${index}`}
                      />
                    </Grid>
                    <Grid
                      md={1}
                      xs={1}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                      }}
                    >
                      <IconButton
                        style={{
                          marginTop: 15,
                          width: 24,
                          height: 24,
                          background: '#c4c4c4',
                        }}
                        aria-label="delete"
                        disabled={selectFields.length === 1}
                        onClick={() => handleRemoveFields(index)}
                      >
                        <RemoveIcon />
                      </IconButton>
                    </Grid>
                  </Grid>
                </>
              );
            })}
            {selectFields.length !== listNewAttributeConvert.length ? (
              <div className={classes.divIcon}>
                <Box>
                  <IconButton
                    className={classes.boxIcon}
                    onClick={handleAddFields}
                  >
                    <AddIcon />
                  </IconButton>
                  Thêm mới thuộc tính
                </Box>
              </div>
            ) : null}
          </Grid>
          <div style={{ width: '100%', display: 'flex', padding: 4}} className={classes.contentCheckBox}>
              <FormGroup>
               <FormControlLabel control={<Checkbox checked={isChecked}  onChange={handleChangeCheckBox}/>} label="Admin" style={{fontFamily: "Noto Sans,sans-serif"}} />
              </FormGroup>
            </div>
        </Box>
      </>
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

export default memo(EditMapping);
