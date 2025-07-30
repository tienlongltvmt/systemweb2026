import React, { useState, useEffect, memo } from 'react';
import { Typography, Grid, Box } from '@material-ui/core';
import useStyles from './styles';
import { useDispatch, useSelector } from 'react-redux';
import * as assginCodeAction from '@actions/assignCode';
import * as _ from 'lodash';
import { useForm } from 'react-hook-form';
import SearchButton from '@helpers/GroupButton/SearchButton';
import { getUserInfoAruze } from '@commons/storage';
import SelectFieldDefaultHasValue from '@helpers/SelectFieldDefault/selectFieldDefaultHasValue';



const HeaderSearchComponent = (props) => {
  const {
    isSearching,
    handleChangeFilterWork,
    filterWork,
    handleSearchData,
    actionSearchListAssignCode,
    setDataGetStaff,
    dataGetStaff,
    handleFilterSearch,
    staff,
    receptionDepartment,
    defaultListCode,
    listOptionAction,
    status,
    setStatus
  } = props;
  const classes = useStyles();
  const { control, getValues, setValue } = useForm();
  //state
  const dispatch = useDispatch()
  const userInfo = getUserInfoAruze()?.login;
  const dataSearch = useSelector(state => state.assignCode.dataSearchCode)
  const [dataOptionCode, setDataOptionCode] = useState([]);
  const [dataSearchListCode, setDataSearchListCode] = useState(null);
  const [isSearchingCode, setIsSearchingCode] = useState([]);
 
  const statusAssignCode = useSelector(
    (state) => state?.assignCode?.status
  );
  useEffect(()=>{
    if(!statusAssignCode.isLoadingSearch){
      setIsSearchingCode(false)
    }
  },[statusAssignCode])  

  useEffect(() => {
    if(dataSearchListCode){
      const timeOutId = setTimeout(()=>{
        dispatch(assginCodeAction.searchListCodeAction(dataSearchListCode))
      },700)
      return () => clearTimeout(timeOutId);
    }
  }, [dataSearchListCode]);

  const handleSearchCode = (params)=>{
    if (
      !_.isEmpty(String(params.inputValue)) &&
      !_.isEqual(_.trim(String(params.inputValue)))
    ) {
      setIsSearchingCode(true)
      const{ inputValue }= params
      const payload = {
        login:userInfo,
        filter_condition:{active:true,
          keyword:inputValue ? String(inputValue) : '',
        },
        limit:100,
        page:1,
      }
      setDataSearchListCode(payload)
    }
    if (_.isEmpty(String(params.inputValue))) {
      setIsSearchingCode(false);
      dispatch(assginCodeAction.actionRestSearchCode());
    }

  }
  //code
  useEffect(() => {
    if (defaultListCode && defaultListCode?.length > 0) {
      handleDataOptionCode(defaultListCode);
    }
  }, [defaultListCode]);

  const handleDataOptionCode = (data) => {
    const dataOptionCodeTmp = [];
    data.map((item) => {
      dataOptionCodeTmp.push({
        label: item?.code,
        value: item?.id,
        id: item?.id,
      });
    });
    setDataOptionCode(dataOptionCodeTmp);
  };
  //choose
  const handleChooseOptions = (key, value) => {
      if (key == 'department_id') {
        setDataGetStaff({ ...dataGetStaff, department_id: value?.value });
      }
      if (key === 'active') {
        setStatus(value?.value);
      }
    return handleChangeFilterWork(key, value);
  };

  const renderFooterPopup = () => {
    return (
      <Box className={classes.footer}>
        <SearchButton onClick={actionSearchListAssignCode} />
      </Box>
    );
  };
  //list option convert
  const ListEmployeeConvert =
    Array.isArray(staff) && staff.length > 0
      ? staff.map((item) => {
          return {
            value: item?.id,
            label:
              item?.barcode && item?.name
                ? `[${item?.barcode}]-${item?.name}`
                : item?.name,
            id: item?.id,
          };
        })
      : [];
  const listConvertDepartment =
    Array.isArray(receptionDepartment) && receptionDepartment.length > 0
      ? receptionDepartment.map((item) => {
          return {
            value: item?.id,
            label:
              item?.code && item?.name
                ? `[${item?.code}]-${item?.name}`
                : item?.name,
            id: item?.id,
          };
        })
      : [];

  const listConvertCodeSearch = dataSearch.length > 0 ? dataSearch.map(item=>{
    return{
      id:item.id,
      label:item.code,
      value:item.id
    }
  }) : dataOptionCode
  useEffect(() => {
    if(filterWork?.filter_condition){
      setValue('active', filterWork?.filter_condition?.active === false ?
      'false' : 
      filterWork?.filter_condition?.active === true ? 'true' : 'none');
    }
    const listener = event => {
      if (event.code === "Enter" || event.code === "NumpadEnter") {
        actionSearchListAssignCode();
        event.preventDefault();
      }
    };
    document.addEventListener("keydown", listener);
    return () => {
      document.removeEventListener("keydown", listener);
    };
  }, [filterWork]);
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
                fontStyle: 'normal',
                fontSize: 24,
                lineHeight: '29px',
              }}
            >
              Mã giao việc
            </Typography>
          </Box>
        </Grid>
      </Grid>
      <Grid container className={classes.headerSelect}>
        <SelectFieldDefaultHasValue
          name={'department_id'}
          placeholder="Bộ phận tiếp nhận"
          label="Bộ phận tiếp nhận"
          control={control}
          dataOption={_.uniqBy(listConvertDepartment,'id')}
          isSearching={isSearching}
          handleChange={(event) => handleChooseOptions('department_id', event)}
          onChangeSearch={_.debounce(handleFilterSearch, 100)}
          defaultValue={
            Array.isArray(filterWork?.value?.department_id)
              ? filterWork?.value?.department_id[0]
              : []
          }
          value={getValues('department_id')}

        />
        
        <SelectFieldDefaultHasValue
          name={'code'}
          placeholder="Mã giao việc"
          label="Mã giao việc"
          control={control}
          isSearching={isSearchingCode}
          dataOption={ listConvertCodeSearch ? _.uniqBy(listConvertCodeSearch,'id') : []}
          handleChange={(event) => handleChooseOptions('code', event)}
          onChangeSearch={_.debounce(handleSearchCode, 100)}
          defaultValue={
            Array.isArray(filterWork?.value?.code)
              ? filterWork?.value?.code[0]
              : []
          }
          value={getValues('code')}
        />
        <SelectFieldDefaultHasValue
          name={'employee_id'}
          control={control}
          placeholder="Nhân viên"
          label="Nhân viên"
          dataOption={_.uniqBy(ListEmployeeConvert,'id')}
          isSearching={isSearching}
          onChangeSearch={_.debounce(handleFilterSearch, 100)}

          handleChange={(event) => handleChooseOptions('employee_id', event)}
          defaultValue={
            Array.isArray(filterWork?.value?.employee_id)
              ? filterWork?.value?.employee_id[0]
              : []
          }
          value={getValues('employee_id')}

        />
        <SelectFieldDefaultHasValue
          name={'active'}
          label="Trạng thái"
          control={control}
          placeholder="Trạng thái"
          dataOption={listOptionAction || []}
          handleChange={(event) => handleChooseOptions('active', event)}
          defaultValue={status}
          value={getValues('active')}
          isNoClearable={true}
        />

        {renderFooterPopup()}
      </Grid>
    </div>
  );
};

export default memo(HeaderSearchComponent);
