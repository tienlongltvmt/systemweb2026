import React, { memo, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Box, Grid, Typography } from '@material-ui/core';
import * as _ from 'lodash';
import useStyles from './styles';
import { TextFieldDefault } from '@helpers/';
import { useSelector } from 'react-redux';
import { convertDataListDescription } from '@constants/shared';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { getUserInfoAruze } from '@commons/storage';

function Additional(props) {
  const classes = useStyles();
  const { control,onChangeSearch,setChangeDataCustom,isSearching,errors,setValue} = props;
  // const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  // const dataSearch = useSelector((state) => state.search.dataSearch);
  // const statusSearch = useSelector((state) => state.search.status);
  // const userProfile = getUserInfoAruze();
  
  const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};
  const {DATA = {}} = dataWorkDetailNewV2;
  const { DATA : dataNew ={}} = DATA;
  // const listDepartment =
  // useSelector((state) => state.department.dataListDepartment) || [];
  // const listConvertDepartment =
  //   listDepartment && convertDataListDescription(listDepartment,true);
  // const listConvertDataSearchDepartment =
  //   !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
  //     ? convertDataListDescription(dataSearch,true)
  //     : listConvertDepartment;
  // useEffect(()=>{
  //   if(processWork && processWork?.author_department_id && processWork?.author_department_name){
  //     const data = {
  //       id:processWork?.author_department_id,
  //       label:processWork?.author_department_name,
  //       value:processWork?.author_department_id,
  //     }
  //     handleSetValue(data)
  //   }
  //   else{
  //   if(userProfile && userProfile?.department_id && userProfile?.department_name){
  //     const data = {
  //       id:userProfile?.department_id,
  //       label:userProfile?.department_name,
  //       value:userProfile?.department_id,
  //     }
  //     handleSetValue(data)
  //   }
  // }
  // },[processWork,userProfile])
  
  useEffect(()=>{
    handleSetValue(dataNew.author_department_id)
  },[dataNew])

  const handleSetValue = (data = {}) =>{
    setValue('author_department_id',{id:data.id,label:data.name,value:data.id})
  }
  return (
    <Box className={classes.root}>
      {/* <Typography className={classes.heading}>
        Thông tin hồ sơ bổ sung
      </Typography> */}
      <Grid item container className={classes.listInfomation}>
        <Grid md={4} xs={12}>
          <Box className={classes.boxSelect}>
            <SelectFieldDefault
              readOnly={true}
              label="Phòng ban trình"
              placeholder="Chọn phòng ban trình"
              handleChange={(event) =>
                setChangeDataCustom('author_department_id', event)
              }
              // onChangeSearch={_.debounce(onChangeSearch, 100)}
              // isSearching={isSearching}
              control={control}
              // dataOption={isSearching ? [] : listConvertDataSearchDepartment}
              name="author_department_id"
              disabled={true}
              isDisable={true}
             />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

Additional.propTypes = {};

export default memo(Additional);
