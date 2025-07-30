import * as moment from 'moment';
import * as React from 'react';
import {useState,useEffect} from 'react';
import {
    Box, Grid, Typography,FormControl
} from '@material-ui/core';
import DatePicker, { DateObject, getAllDatesInRange } from 'react-multi-date-picker';
import clsx from 'clsx';
// import { useController } from 'react-hook-form';
import useStyles from './styles';

function RangeDate(props) {
    const {getValueRangeDate} = props;
    const classes = useStyles();
    const [values, setValues] = useState([
        new DateObject().subtract(4, 'days'),
        new DateObject().add(4, 'days')
    ]);
    const handleChangeDate =(value)=>{
        setValues(value);
        if(value){
            getValueRangeDate(value);
        }
    };
    return (
        <DatePicker
            value={values}
            onChange={handleChangeDate}
            range
            format={'DD/MM/YYYY'}
        />
    );
}
export default RangeDate;
