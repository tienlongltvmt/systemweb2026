import React, { useState, useEffect, Fragment } from 'react';
import { Typography, Grid, Box, Button } from '@material-ui/core';
import { convertDataListDescription } from '../../../constants/shared';
import * as getListRequestAction from '@actions/configurationTopic';
import useStyles from './styles';
import { useSelector, useDispatch } from 'react-redux';
import * as searchActions from '@actions/search';
import { optionsSelectFieldReportProfile } from '@constants/defaultValue';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { useForm } from 'react-hook-form';
import { getModelName } from '@constants/shared';
import GroupButton from '@helpers/GroupButton';
import SelectFieldDefaultHasValue from '@helpers/SelectFieldDefault/selectFieldDefaultHasValue';

const HeaderSearchComponent = (props) => {
  const {
    handleChangeFilterWork,
    filterListWorkFlow,
    actionSearchWorkFlow,
    dataListOption,
    setDataListOption,
    listOptionAction,
  } = props;
  const classes = useStyles();
  const userInfoAruze = getUserInfoAruze();

  //state
  const [listSelect, setListSelect] = useState([]);
  const [dataService, setDataService] = useState([]);
  const [dataDepartment, setDataDepartment] = useState([]);
  const [dataCategory, setDataCategory] = useState([]);
  const [dataSearchType, setDataSearchType] = React.useState();

  const dispatch = useDispatch();

  // search
  let paramsSearchDefault = {
    login: userInfoAruze?.login,
    modelName: false,
    key_word: '',
    limit: 100,
    type_menu: 'cms',
  };
  const [isSearching, setIsSearching] = React.useState(false);
  const dataSearch = useSelector((state) => state.search.dataSearch);
  const statusSearch = useSelector((state) => state.search.status);
  const statusConfig = useSelector((state) => state.configTopic.status);
  const [searchKey, setSearchKey] = React.useState('');
  const [paramsSearch, setParamsSearch] = React.useState(paramsSearchDefault);
  const [serviceId, setServiceId] = React.useState('');
  //selector
  const dataConfigInfo = useSelector((state) => state?.config?.dataConfigInfo);
  const dataListDepartment = useSelector(
    (state) => state?.department?.dataListDepartment
  );

  const dataListCategory = useSelector(
    (state) => state.configTopic.listConfigurationTopic
  );

  useEffect(() => {
    if (dataListDepartment && dataListDepartment.length > 0) {
      handleDataDepartment();
    }
  }, [dataListDepartment]);

  useEffect(() => {
    if (dataConfigInfo && dataConfigInfo?.total_record > 0) {
      handleDataConfigService();
    }
  }, [dataConfigInfo]);

  useEffect(() => {
    if (dataListCategory && Array.isArray(dataListCategory)) {
      handleDataCategory();
    }
  }, [dataListCategory]);
  useEffect(() => {
    handleDefaultOption();
  }, []);

  const handleDefaultOption = () => {
    const optionTmp = optionsSelectFieldReportProfile.filter(
      (item) => item?.id > 10 && item?.id < 13
    );
    const optionLeftTmp = optionsSelectFieldReportProfile.filter(
      (item) => item?.id
    );

    optionTmp.push(optionsSelectFieldReportProfile[8]);
    setListSelect(optionTmp);
  };
  // const [dataSearch, setDataSearch] = useState({
  //   key: '',
  //   model: '',
  //   keyword: '',
  // });
  const handleSearch = (key, value) => {
    const modelSearch = renderModelByKey(key);
    setDataSearch({
      key: key,
      model: modelSearch,
      keyword: value,
    });
  };
  const handleDataConfigService = () => {
    const dataServiceTmp = [];
    dataConfigInfo?.list_service.map((item) => {
      dataServiceTmp.push({
        label: item?.code && item?.name ? `[${item.code}] - ${item.name}` : item.name,
        value: item?.id,
        id: item?.id,
      });
    });
    setDataService(dataServiceTmp);
  };
  const handleDataCategory = () => {
    
   const dataCategoryTmp = dataListCategory?.length > 0 ? dataListCategory.map((item) => {
      return{
        label: item?.code && item?.name ? `[${item.code}] - ${item.name}` : item.name,
        value: item?.id,
        id: item?.id,
      }
    }): [];
    setDataCategory(dataCategoryTmp);
  };

  const handleDataDepartment = () => {
    const dataDepartmentTmp =
      dataListDepartment && convertDataListDescription(dataListDepartment);
    setDataDepartment(dataDepartmentTmp);
  };

  // effect pending
  React.useEffect(() => {
    if (!_.isEmpty(searchKey) && paramsSearch.modelName) {
      const timeOutId = setTimeout(() => {
        dispatch(searchActions.search({ ...paramsSearch }));
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [searchKey]);

  //choose
  const handleChooseOptions = (key, value) => {
    if (value?.value) {
      if (key === 'service_ids') {
        setServiceId(value?.value);
        const checkUnique = dataService.findIndex(
          (item) => item?.value == value?.value
        );
        if (checkUnique == -1) {
          const dataTmp = dataService;
          dataTmp.push(value);
          setDataService(dataTmp);
        }
      }
      if (key == 'category_ids') {
        const checkUnique = dataCategory.findIndex(
          (item) => item?.value == value?.value
        );
        if (checkUnique == -1) {
          const dataTmp = dataCategory;
          dataTmp.push(value);
          setDataCategory(dataTmp);
        }
      }
      if (key === 'active') {
        setDataListOption(value?.value);
      }
    }else{
      if(key === 'service_ids'){ 
        setServiceId(null) 
      }
    }
    // setListDataSearch([]);
    return handleChangeFilterWork(key, value);
  };
  const handleThreadData = (key) => {
    const { iSearchDepartment ,iSearchService , iSearchTheme } = statusSearch
    if(!_.isEmpty(dataSearch) && dataSearch?.length > 0 && (iSearchTheme ||iSearchService || iSearchDepartment ? true : false)){
      const dataSearchConvert =
      dataSearch.map((item) => ({
            id: item.id,
            value: item.id,
            label: item?.code && item?.name ? `[${item.code}] - ${item.name}` : item.name,
      }))
      return dataSearchConvert
    }
    switch (key) {
      case 'listDepartment':
        return _.uniqBy(dataDepartment, 'id');

      case 'listService':
        return _.uniqBy(dataService, 'id');

      case 'listType':
        return _.uniqBy(dataCategory, 'id');
      default:
        return key;

    
    }
  };
  const { control, getValues, setValue } = useForm();
  const { ButtonAccept } = GroupButton;
  const styleCustom = {
    button: {
      background: 'rgb(255, 194, 14)',
      width: 118,
      height: 40,
    },
    title: {
      color: '#ffffff',
    },
  };
  const renderFooterPopup = () => {
    return (
      <ButtonAccept
        title="Tìm kiếm"
        styleCustom={styleCustom}
        onClick={actionSearchWorkFlow}
      />
    );
  };
  const onChangeSearch = (params) => {
    const { fieldName, inputValue } = params;
    if (
      !_.isEmpty(String(inputValue)) &&
      !_.isEqual(_.trim(String(inputValue)), String(searchKey))
    ) {
      setIsSearching(true);
      let filterSearch = {
        ...paramsSearch,
        modelName: getModelName(params.fieldName),
        key_word: _.trim(params?.inputValue),
      };
      setParamsSearch({ ...filterSearch });
      if (fieldName === 'type_ids') {
        const payload = {
          login: userInfoAruze?.login,
          type_menu: 'cms',
          service_ids: serviceId ? [serviceId] : [],
          keyword: String(inputValue),
        };
        return setDataSearchType(payload);
      }
      if (fieldName === 'category_ids') {
        setParamsSearch({
          ...filterSearch,
          filter_domain_type: Number(getValues('type_id').value),
        });
      }
      setSearchKey(_.trim(String(inputValue)));
    }
    if (_.isEmpty(String(params.inputValue))) {
      setIsSearching(false);
      dispatch(searchActions.resetSearch());
    }
  };

  useEffect(() => {
    if (dataSearchType) {
      const timeOutId = setTimeout(() => {
        dispatch(getListRequestAction.getListRequestTypes(dataSearchType));
      }, 700);
      return () => clearTimeout(timeOutId);
    }
  }, [dataSearchType]);

  React.useEffect(() => {
    const isSearch = statusSearch?.isLoading;
    if (!isSearch) {
      setIsSearching(false);
    }
  }, [statusSearch]);

  React.useEffect(() => {
    const isSearchConfig = statusConfig?.isLoading;
    if (!isSearchConfig) {
      setIsSearching(false);
    }
  }, [statusConfig]);
 
  
  useEffect(() => {
    if(filterListWorkFlow?.filter_condition){
      setValue('active', filterListWorkFlow?.filter_condition?.active === false ?
      'false' : 
      filterListWorkFlow?.filter_condition?.active === true ? 'true' : 'none');
      setValue('type_ids', filterListWorkFlow?.filter_condition?.request_type_id);
      setValue('assign_department_ids', filterListWorkFlow?.filter_condition?.department_id);
      setValue('service_ids', filterListWorkFlow?.filter_condition?.service_ids);

    }
    const listener = event => {
      if (event.code === "Enter" || event.code === "NumpadEnter") {
        actionSearchWorkFlow();
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", listener);
    return () => {
      document.removeEventListener("keydown", listener);
    };
  }, [filterListWorkFlow]);
  return (
    <div className={classes.headerContainer}>
      <Grid
        item
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          width: '100%',
          borderBottom: ' 1px solid #E6E8EC',
          paddingBottom: 14,
        }}
      >
        <Grid item md={6} xs={6}>
          <Box>
            <Typography
              className={classes.headerSearchTitle}
              style={{
                margin: 0,
                fontSize: 24,
                fontFamily: 'Noto Sans,sans-serif',
                lineHeight: '29px',
              }}
            >
              Khai báo Luồng quy trình
            </Typography>
          </Box>
        </Grid>
      </Grid>

      <Grid container className={classes.headerSelect}>
        {listSelect &&
          Array.isArray(listSelect) &&
          listSelect.map((item, index) => {
            return (
              <Fragment key={`${item.label}-${index}`}>
                {item.isSearch && (
                  <SelectFieldDefaultHasValue
                    name={item?.key}
                    label={
                      item?.data === 'listDepartment' ? 'Đơn vị' : item?.label
                    }
                    placeholder={
                      item?.data === 'listDepartment'
                        ? 'Tất cả đơn vị'
                        : item?.label
                    }
                    control={control}
                    dataOption={handleThreadData(item?.data)}
                    handleChange={(event) =>
                      handleChooseOptions(item?.key, event)
                    }
                    defaultValue={filterListWorkFlow?.value[item?.key][0]}
                    onChangeSearch={_.debounce(onChangeSearch, 100)}
                    isSearching={isSearching}
                    value={getValues(item?.key)}
                  />
                )}
              </Fragment>
            );
          })}

        <SelectFieldDefaultHasValue
          name={'active'}
          label="Trạng thái"
          control={control}
          placeholder="Trạng thái"
          dataOption={listOptionAction || []}
          handleChange={(event) => handleChooseOptions('active', event)}
          defaultValue={dataListOption || listOptionAction[1]?.label}
          value={getValues('active')}
          isNoClearable={true}
        />
        {renderFooterPopup()}
      </Grid>
    </div>
  );
};

export default HeaderSearchComponent;
