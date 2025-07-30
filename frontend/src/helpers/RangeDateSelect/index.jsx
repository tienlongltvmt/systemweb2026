import * as moment from 'moment';
import * as React from 'react';
import {useState,useEffect} from 'react';
import DatePicker, { DateObject, getAllDatesInRange } from 'react-multi-date-picker';
import DatePanel from 'react-multi-date-picker/plugins/date_panel';
import clsx from 'clsx';
// import { useController } from 'react-hook-form';
import useStyles from './styles';
import {icons} from '@assets/index';
import { Input } from '@material-ui/core';

function RangeDateSelect(props) {
    const {getValueRangeDate,keyField='rangeDate',txtPlaceHolder='Thời gian',placeholder,value=['',''],valueDate} = props;
    const classes = useStyles();
    const [values, setValues] = useState([
        '',''
    ]);

    const handleChangeDate =(value)=>{
        setValues(value);
        if(value &&  Array.isArray(value) &&
       value.length ==2){
            getValueRangeDate(keyField,value);
        }
        if(value &&  Array.isArray(value) &&
       value.length ==0){
            getValueRangeDate(keyField,value);
        }
    };
    return (
        <DatePicker
            containerStyle={{
                color:'black'
            }}
            inputClass={classes?.containerSelect}
            value={valueDate ? valueDate : values}
            onChange={handleChangeDate}
            range
            format={'DD/MM/YYYY'}
            plugins={[
                <DatePanel/> 
            ]}
            type='custom'
            /* TODO: @Dao Fix conflict with staging */
            render={<DatePickerCustom
                value={valueDate ? valueDate : values}
                placeholder={txtPlaceHolder}
            />}
        />
    );
}
export default RangeDateSelect;

const DatePickerCustom =(props)=>{
    const {openCalendar, value,placeholder}= props;
    const classes = useStyles();
    let from = value[0] && !(value[0] === 'undefined') ? `${value[0]}` : '';
    let to = value[1] && !(value[1] === 'undefined') ? `${value[1]}` : '';

    const valueSelect = from && to ? from + ' ~ ' + to : from;

    return(
        <Input className={classes?.containerSelect}
            disableUnderline={true}
            placeholder={placeholder}
            value={valueSelect}
            onFocus={openCalendar}
            endAdornment={
                <img className={classes?.iconCalender} 
                    src={icons?.dateIcon}/>
            }
        />
    );
};