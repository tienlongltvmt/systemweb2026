import * as moment from 'moment';
import * as React from 'react';
import { useState, useEffect } from 'react';
import DatePicker, { DateObject, getAllDatesInRange } from 'react-multi-date-picker';
import DatePanel from 'react-multi-date-picker/plugins/date_panel';
import clsx from 'clsx';
// import { useController } from 'react-hook-form';
import useStyles from './styles';
import { icons } from '@assets/index';
import { Box, Input } from '@material-ui/core';

const RangeDateCustomize = props => {
    const { onChange, value, placeHolder } = props;
    const datepickerRef = React.useRef(null)
    const classes = useStyles();

    return (
        <Box 
            style={{
                position: 'relative',
            }}
        >
            <DatePicker
                ref={datepickerRef}
                containerStyle={{
                    color: 'black',
                    width: '100%'
                }}
                format={'DD/MM/YYYY'}
                inputClass={classes?.containerSelect}
                value={value}
                onChange={onChange}
                placeholder={placeHolder}
                range
                plugins={[
                    <DatePanel />
                ]}>

            </DatePicker>
            <img className={classes?.iconCalender}
                src={icons?.CalendarMinimalistic} onClick={() => {
                    if(datepickerRef.current){
                        datepickerRef.current.openCalendar()
                     }
                }} />
        </Box>
    );
}

export { RangeDateCustomize };