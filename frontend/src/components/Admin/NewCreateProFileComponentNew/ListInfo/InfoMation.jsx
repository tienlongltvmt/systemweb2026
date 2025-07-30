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
import TableCustomDynamic from './TableCustom';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import useStyles from './styles';
import { useParams } from 'react-router';
import { useSelector } from 'react-redux';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';

const InfoMation = (props) => {
  const classes = useStyles();
  const {
    setChangeDataCustom,
    errors,
    control,
    getValues,
    onChangeSearch,
    isSearching,
    setValue,
    isDisabled,
    watch,
    data,
    dataBakupRef,
    dataForEdit,
    setDataForEdit,
  } = props;
  const { id } = useParams()
  const [isBudgetAdvance, setIsBudgetAdvance] = useState(false);
  const handleClickBudgetAdvance = (event) => {
    const { target: { checked } } = event;
    setIsBudgetAdvance(checked);
    setValue('isAdvance', checked);
    setChangeDataCustom('has_fund_advance', checked)
    if(!checked){
      setChangeDataCustom('refreshAdvance')
    }
  }
  // const processWork = useSelector((state) => state?.work?.dataWorkDetail);
  // const dataContentProfile = useSelector((state)=> state.work.dataWorkDetailContent);
  useEffect(() => {
    if (data && id) {
      setIsBudgetAdvance(data?.has_fund_advance)
    }
  }, [data])


  const listReason = useSelector((s) => s.work.fundReasons)
  const dataSearch = useSelector((s) => s.work.dataSearchReason)
  const listReasonConvert = listReason?.length > 0 ? listReason.map((item) => {
    return {
      id: item.id,
      label: item.name,
      value: item.id,
    }
  }) : []

  const listReasonSearch = dataSearch && dataSearch?.length > 0 ? dataSearch.map((i) => { return { id: i.id, label: i.name, value: i.id } }) : listReasonConvert

  const isReadOnly = !!isDisabled && id
  const handleOnChange = (e, val) => {
    setValue('short_name', val)
    setChangeDataCustom('short_name', val)
  }

  return (
    <Box className={classes.root}>
      <Box className={classes.rootInfomation}>
        <Grid item container className={classes.listInfomationAdditional}>
          <Grid md={6} xs={12}>
            <Box className={classes.boxSelect}>
              <TextFieldDefault
                requireSignal
                isNoLabel={false}
                title="Nội dung trình"
                placeholder="Nội dung trình (50 ký tự, đồng bộ SAP)"
                control={control}
                handleOnChange={handleOnChange}
                name="short_name"
                // name="name_request"
                error={_.get(errors, 'short_name', '')}
                // require
                disabled={isDisabled}
                isCountLength={true}
                maxLength={50}
                textDefault ={getValues().short_name}
                idError="short_name"
              />
            </Box>
          </Grid>
          <Grid md={4} xs={12} className={classes.gridSelect}>

            <Box className={classes.boxSelect}>
              <SelectFieldDefault
                // require
                isNoLabel={false}
                label="Lý do trình ngân sách"
                placeholder="Chọn lý do trình ngân sách"
                control={control}
                name="fund_reason_id"
                onChangeSearch={_.debounce(onChangeSearch, 100)}
                handleChange={(event) => {
                  setChangeDataCustom('fund_reason_id', event);
                }}
                dataOption={isSearching ? [] : listReasonSearch}
                isSearching={isSearching}
                isDisable={isDisabled}
                error={_.get(errors, 'fund_reason_id', '')}
                id="fund_reason_id"
              />
            </Box>
          </Grid>
          <Grid md={2} xs={12} style={styleAdvance}>
            <Box className={classes.boxHeading}>
              <Typography className={classes.heading}></Typography>
              <FormControlLabel
                name='isAdvance'
                style={{ fontSize: 14, paddingTop: 20 }}
                control={
                  <Checkbox
                    color="primary"
                    onClick={handleClickBudgetAdvance}
                    checked={isBudgetAdvance}
                    // checked={data?.has_fund_advance}    
                    disabled={isDisabled}
                    icon={<img src={borderCheckBox} alt="" />}
                    checkedIcon={<img src={iconChecked} alt="" />}
                  />
                }
                label="Có tạm ứng"
              />
            </Box>
          </Grid>
        </Grid>
      </Box>
      <TableCustomDynamic
        getValues={getValues}
        setValue={setValue}
        control={control}
        setChangeDataCustom={setChangeDataCustom}
        isBudgetAdvance={isBudgetAdvance}
        isDisabled={isDisabled}
        onChangeSearch={onChangeSearch}
        isSearching={isSearching}
        errors={errors}
        watch={watch}
        data={data}
        dataBakupRef={dataBakupRef}
        dataForEdit={dataForEdit}
        setDataForEdit={setDataForEdit}
      />
    </Box>
  );
};

export default memo(InfoMation);


const styleAdvance = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center"
}