import React, { memo, useEffect, useState } from 'react';
import { Box, Grid, Typography, Button } from '@material-ui/core';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import {
  convertDataListDescription,
  convertDataListDetail,
} from '@constants/shared';
import { useSelector } from 'react-redux';
import { convertProperty } from '@commons/utils';
import icons from '@assets/icon';

const styleActive = { background: 'rgba(109, 160, 255, 0.2)' };

const Submit = (props) => {
  const classes = useStyles();
  const {
    setChangeDataCustom,
    errors,
    control,
    getValues,
    onChangeSearch,
    isSearching,
    id,
    isDisabled,
    setValue,
    getDeadLineRequest
  } = props;

  const [activeImpact, setActiveImpact] = useState();
  const [activeUrgency, setActiveUrgency] = useState();
  const detailWork = useSelector(state=>state?.work?.dataWorkDetailContent);
  const detailWorkStatus = useSelector(state=>state?.work.dataWorkDetail?.user_id_status);
  const dataSearch = useSelector((state) => state.search.dataSearch);
  const statusSearch = useSelector((state) => state.search.status);
  // list phòng ban
  const listDepartment =
    useSelector((state) => state.department.dataListDepartment) || [];
  const listConvertDepartment =
    listDepartment && convertDataListDescription(listDepartment);
  const listConvertDataSearchDepartment =
    !_.isEmpty(dataSearch) && statusSearch.iSearchDepartment
      ? convertDataListDescription(dataSearch)
      : listConvertDepartment;
  // list chủ trì
  const listUserDepartment = useSelector(
    (state) => state.department.dataListUser
  );
  const listConvertUserDepartment = !_.isEmpty(listUserDepartment)
    ? convertDataListDetail(listUserDepartment, true)
    : [];
  const listConvertDataSearchPersonnelSUser =
    !_.isEmpty(dataSearch) && statusSearch.isSearchUser
      ? convertDataListDetail(dataSearch, true)
      : listConvertUserDepartment;

  //list ưu tiên
  const listUrgencyConfig = useSelector(
    (state) => state.config.dataUrgencyConfig
  );

  const listUrgencyConvert = convertProperty(listUrgencyConfig, 'urgency');
  // list quan trọng
  const listImpactConfig = useSelector(
    (state) => state.config.dataImpactConfig
  );
  const listImpactCovert = convertProperty(listImpactConfig, 'impact');

  const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};
  const {DATA = {}} = dataWorkDetailNewV2;
  const { DATA : dataNew ={}} = DATA;
  const  {default_impact = [],default_urgency =[]} =dataNew;

  const handleUrgency = (index, code) => {
    if(!!isDisabled && id) return 
    setActiveUrgency(code);
    setChangeDataCustom('default_urgency', code);
    getDeadLineRequest({
      default_urgency:code,
      department_id:getValues()?.department_id?.id
    })
  };

  const handleImpact = (index, code) => {

    if(!!isDisabled && id) return 
    setActiveImpact(code);
    setChangeDataCustom('default_impact', code);
  };

  return (
    <>
    {
      getValues('service_id') &&   getValues('type_id') &&
      <Box className={classes.root}>
      {/* <Typography className={classes.heading}>Trình Hộ</Typography> */}
      {/* <Grid item container className={classes.listInfomation}> */}
     
        {/* <Grid md={4} xs={12}>
          <Box className={classes.boxSelect}>
            <SelectFieldDefault
              require
              placeholder="Chọn người chủ trì"
              handleChange={(event) =>
                handleChangeFilterProfile('s_user_id', event)
              }
              control={control}
              dataOption={
                isSearching ? [] : listConvertDataSearchPersonnelSUser
              }
              onChangeSearch={_.debounce(onChangeSearch, 100)}
              isSearching={isSearching}
              label="Người chủ trì"
              name="s_user_id"
              error={_.get(errors, 's_user_id', '')}
            />
          </Box>
        </Grid>
        <Grid md={4} xs={12}></Grid>
      </Grid> */}
      <Grid item container className={classes.listGroup}>
        <Grid md={4} xs={12} className={classes.gridGroup}>
          <Typography className={classes.title}>Mức độ ưu tiên</Typography>
          <Box className={classes.group}>
            {Array.isArray(default_urgency) &&
              default_urgency.length > 0 &&
              default_urgency.map((item, index) => {
                const {active,name,code} = item;
                const currentActive= activeUrgency ? code === activeUrgency: active;

                return (
                  <Button
                    disabled={!!isDisabled && id}
                    key={`impact-${index}`}
                    variant="contained"
                    className={classes.Button}
                    style={currentActive ? styleActive : {}}
                    onClick={() => handleUrgency(index, code)}
                  >
                    {currentActive && <img src={icons.iconAccept} alt="" />}
                    {name}
                  </Button>
                );
              })}
          </Box>
        </Grid>
        <Grid md={8} xs={12} className={classes.gridGroup}>
          <Typography className={classes.title}>Mức độ quan trọng</Typography>
          <Box className={classes.group}>
            {Array.isArray(default_impact) &&
              default_impact.length > 0 &&
              default_impact.map((item, index) => {
              const {active,name,code} = item;
              const currentActive= activeImpact ? code === activeImpact: active;
                return (
                  <Button
                    disabled={!!isDisabled && id}
                    key={`urgency-${index}`}
                    variant="contained"
                    className={classes.Button}
                    style={currentActive ? styleActive : {}}
                    onClick={() => handleImpact(index, code)}
                  >
                    {currentActive && <img src={icons.iconAccept} alt="" />}
                    {name}
                  </Button>
                );
              })}
          </Box>
        </Grid>
      </Grid>
    </Box>
     
    }
    </>
  );
};

export default memo(Submit);
