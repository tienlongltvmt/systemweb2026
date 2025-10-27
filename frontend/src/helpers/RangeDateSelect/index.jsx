import * as moment from 'moment';
import * as React from 'react';
import { useState, useEffect } from 'react';
import DatePicker, { DateObject, getAllDatesInRange } from 'react-multi-date-picker';
import DatePanel from 'react-multi-date-picker/plugins/date_panel';
import clsx from 'clsx';
// import { useController } from 'react-hook-form';
import useStyles from './styles';
import { icons } from '@assets/index';
import { Input } from '@material-ui/core';

function RangeDateSelect(props) {
  const { getValueRangeDate, keyField = 'rangeDate', txtPlaceHolder = 'Thời gian', placeholder, value = ['', ''], valueDate, width } = props;
  const classes = useStyles();
  const [values, setValues] = useState([
    '', ''
  ]);

  const handleChangeDate = (value) => {
    setValues(value);
    if (value && Array.isArray(value) &&
      value.length == 2) {
      getValueRangeDate(keyField, value);
    }
    if (value && Array.isArray(value) &&
      value.length == 0) {
      getValueRangeDate(keyField, value);
    }
  };

  useEffect(() => {
    if (valueDate === null || 
        (Array.isArray(valueDate) && valueDate.length === 0)) {
      setValues(['', '']);
    } else if (Array.isArray(valueDate)) {
      setValues(valueDate);
    }
  }, [valueDate]);

    const handleClosePicker = () => {
    const v = values ?? valueDate ;
    if (!Array.isArray(v)) return;

    const from = v[0];
    const to = v[1];
    if ((from && !to) || (to && !from)) {
      const next = [from || to, from || to];
      setValues(next);
      getValueRangeDate(keyField, next);
    }
  };

  return (
    <div className={classes.containerDatePicker}>
      <DatePicker
        containerStyle={{
          color: 'black',
          display: 'block'
        }}
        inputClass={classes?.containerSelect}
        value={valueDate ? valueDate : values}
        onChange={handleChangeDate}
        onClose={handleClosePicker}
        range
        portal
        format={'DD/MM/YYYY'}
        plugins={[
          <DatePanel />
        ]}
        type='custom'
        /* TODO: @Dao Fix conflict with staging */
        render={<DatePickerCustom
          value={valueDate ? valueDate : values}
          placeholder={txtPlaceHolder}
          width={width}
        />}
      />
    </div>
  );
}
export default RangeDateSelect;

const DatePickerCustom = (props) => {
  const { openCalendar, value, placeholder, width } = props;
  const classes = useStyles();

  return (
    <Input className={classes?.containerSelect}
    style={{
      width: width ? width : '100%'
    }}
      disableUnderline={true}
      placeholder={placeholder}
      value={value}
      onFocus={openCalendar}
      startAdornment={
        <img className={classes?.iconCalender}
          src={icons?.dateIcon}
          onClick={openCalendar} />
      }
    />
  );
};