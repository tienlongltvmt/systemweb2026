// created by vandao 28/03/2022

import { TextFieldDefault , DatePickerHelper } from '@helpers/';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import { Grid} from '@material-ui/core';
import React , { useState } from 'react';
import useStyles from './styles';
import * as _ from 'lodash';
import { convertDataList, convertDateStringLocalToISOUTC } from '@constants/shared';
import { listProjectLevel } from './contant';
import { useParams } from 'react-router';
import NumericInputField from '@helpers/CommonDialog/NumericInput';

const Infomation = (props) => {
  const {
    control,
    isLoading,
    isSearching,
    dataOption,
    fields = [],
    errors,
    handleSearch,
    handleFocus,
    isDisabled,
    getValues,
    setValue,
    watch,
    handleOnChange
  } = props;
  const { id } = useParams()
  const classes = useStyles();
  const dataOptionProjectLevel = convertDataList(listProjectLevel,true) 
  const isReadOnly = !isDisabled && id
  const [minDate,setMinDate] = useState(new Date())
  const [maxDate,setMaxDate] = useState(false);
  const checkMinDate = (key) => {
    if(key === "estimate_end_date" && minDate){
      return minDate
    }
    return new Date()
  }
  const checkMaxDate = (key) => {
    if(key === "estimate_start_date" && maxDate){
      return maxDate
    }
  }
  
  const changeDate = (date,name) => {
      if(name === 'estimate_start_date') return setMinDate(convertDateStringLocalToISOUTC(date))
      if(name === 'estimate_end_date') {
      setMaxDate(convertDateStringLocalToISOUTC(date))
      if( getValues().milestones?.length <= 0 ) return
        getValues().milestones.forEach((ele,key) => {
          setValue(`milestones.${key}.deadline`,null)
      })
    }
  }
  // lọc fileds code nếu là trạng thái view detail;
  const fieldRender = id ? fields.filter((i) => i.name !== 'code')  : fields;
  return (
    <Grid className={classes.groupFiled} container>
      {!_.isEmpty(fieldRender) &&
        fieldRender.map((item, index) => {
          return (
            <Grid xs={12} md={4} className={classes.gridItem} key={index}>
              <>
                {item.type === 'selection' && (
                  <SelectFieldDefault
                    control={control}
                    placeholder={ id ? '' : item.placeholder}
                    require={item.required}
                    label={item.label}
                    id={item.label}
                    error={_.get(errors, item.name, '')}
                    name={item.name}
                    handleFocus={() => handleFocus(item.name)}
                    onChangeSearch={handleSearch}
                    dataOption={isLoading || isSearching ? [] : item.name === 'project_level'? dataOptionProjectLevel : dataOption }
                    isLoading={isLoading}
                    isSearching={isSearching}
                    isDisable={isReadOnly}
                  />
                )}
                {item.type === 'text' && (
                  <TextFieldDefault
                    control={control}
                    placeholder={id ? '' : item.placeholder}
                    require={item.required}
                    title={item.label}
                    isNoLabel={false}
                    id={item.label}
                    error={_.get(errors, item.name, '')}
                    name={item.name}
                    disabled={id && item.name === 'code' ? true : isReadOnly}
                    textDefault = {watch(`${item.name}`)}
                    handleOnChange={handleOnChange}
                    maxLength={item?.maxLength || false}
                    isCountLength={item?.isCountLength || false}
                  />
                )}
                {item.type === 'date' && (
                  <DatePickerHelper
                    control={control}
                    id={item.label}
                    placeholder={id ? '' : item.placeholder}
                    require={item.required}
                    title={item.label}
                    isNoLabel={false}
                    requireSignal={item.required}
                    error={_.get(errors, item.name, '')}
                    name={item.name}
                    minDate={checkMinDate(item.name)}
                    disabled={isReadOnly}
                    maxDate={checkMaxDate(item.name)}
                    handleChangeDate={(e) =>changeDate(e,item.name)}
                    selectTimeStamp
                  />
                )}
                {
                  item.type === 'number' && (
                  <NumericInputField
                    title={item.label}
                    // isNoLabel={false}
                    control={control}
                    type="number"
                    readOnly={isReadOnly}
                    name={item.name}
                    isInteger
                    decimalPlaces={0}
                    placeholder={id ? '' : item.placeholder}
                  />
                  )
                }
              </>
            </Grid>
          );
        })}
    </Grid>
  );
};

export default Infomation;
