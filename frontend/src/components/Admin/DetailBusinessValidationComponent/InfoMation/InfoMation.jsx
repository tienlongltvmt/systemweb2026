import React, { memo, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Checkbox,
  FormControlLabel,
  Grid,
  Typography,
} from '@material-ui/core';
import { TextFieldDefault } from '@helpers/index';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { useParams } from 'react-router';
import { useSelector } from 'react-redux';
import TableCustomDynamic from './TableCustom';
const InfoMation = (props) => {
  const classes = useStyles();
  const {
    handleChangeFilterProfile,
    errors,
    control,
    getValues,
    onChangeSearch,
    isSearching,
    setValue,
    dataCreateProfile,
    isDisabled,
    
  } = props;
  const [isBudgetAdvance, setIsBudgetAdvance] = useState(false);
  const handleClickBudgetAdvance = (event) =>{
    setIsBudgetAdvance(event.target.checked);
  }
  const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  const dataContentProfile = useSelector((state)=> state.work.dataWorkDetailContent);
  useEffect(()=>{
    if(processWork) {
      setIsBudgetAdvance(processWork?.has_fund_advance)
    }  
  },[processWork])

  const { id } = useParams()

  const listReason = useSelector((s)=>s.work.fundReasons)
  const dataSearch =  useSelector((s)=>s.work.dataSearchReason)
  const listReasonConvert = listReason?.length >0 ?listReason.map((item)=>{
    return{
      id:item.id,
      label:item.name,
      value:item.id,
    } 
  }) : []

  const listReasonSearch = dataSearch && dataSearch?.length > 0   ? dataSearch.map((i)=>{return{id:i.id,label:i.name,value:i.id}})  : listReasonConvert
  
  const isReadOnly = !isDisabled && id
  useEffect(()=>{
    if (id && processWork?.fund_reason_id && listReason) {
      const item =  listReason && listReason.length > 0 ? listReason.find(i=>i.id === processWork?.fund_reason_id?.id) : null;
          if(item && item?.id && item?.name !== ''){
            const itemOption = {
              id:item.id,
              label:item.name,
              value:item?.id
            }
              setValue(`fund_reason_id`, itemOption);
          }
      }
  },[processWork,listReason])

  useEffect(()=>{
    if (id && processWork?.short_name) {
      setValue(`short_name`, processWork?.short_name);
    }
  },[processWork])

  return (
    <Box className={classes.root}>
      <Box className={classes.rootInfomation}>
        <Box className={classes.boxHeading}>
          <Typography className={classes.heading}></Typography>
          <FormControlLabel
            control={
              <Checkbox color="primary" onClick={handleClickBudgetAdvance} checked={isBudgetAdvance}     disabled={!isDisabled && id}/>
            }
            label="Có tạm ứng"
          />
        </Box>
        <Grid item container className={classes.listInfomationAdditional}>
          <Grid md={8} xs={12}>
            <Box className={classes.boxSelect}>
              <TextFieldDefault
                requireSignal
                isNoLabel={false}
                title="Nội dung trình ngân sách ( 50 ký tự, đồng bộ SAP )"
                placeholder="Nội dung trình ngân sách ( 50 ký tự, đồng bộ SAP )"
                control={control}
                // handleOnChange={handleChangeFilterProfile}
                name="short_name"
                require
                disabled={!isDisabled && id}
              />
            </Box>
          </Grid>
          <Grid md={4} xs={12} className={classes.gridSelect}>
            
            <Box className={classes.boxSelect}>
            <SelectFieldDefault
              require
              isNoLabel={false}
              label="Lý do trình hồ sơ"
              placeholder="Chọn lý do trình hồ sơ"
              control={control}
              name="fund_reason_id"
              handleChange={(event) => {
                handleChangeFilterProfile('fund_reason_id', event);
              }}
              dataOption={isSearching ? [] : listReasonSearch}
              isSearching={isSearching}
              readOnly={isReadOnly}
            />
            </Box>
          </Grid>
        </Grid>
      </Box>
      <TableCustomDynamic
        setValue={setValue}
        dataCreateProfile={dataCreateProfile}
        control={control}
        handleChangeFilterProfile={handleChangeFilterProfile}
        isBudgetAdvance={isBudgetAdvance}
        isDisabled={isDisabled}
      />
    </Box>
  );
};

export default memo(InfoMation);
