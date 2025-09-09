import * as React from 'react';
import { useState, useEffect } from 'react';
import DatePicker from 'react-multi-date-picker';
import DatePanel from 'react-multi-date-picker/plugins/date_panel';
import useStyles from './styles';
import { icons } from '@assets/index';
import { Box, Input } from '@material-ui/core';

const RangeDatePicker = ({ onChange, value, placeHolder }) => {
    const datepickerRef = React.useRef(null);
    const classes = useStyles();

    const [internalValue, setInternalValue] = useState(value || []);

    useEffect(() => {
        setInternalValue(value || []);
    }, [value]);

    const handleChange = (val) => {
        setInternalValue(val);
        if (Array.isArray(val) && val.length === 2) {
            onChange?.(val);
        }
        try {
            datepickerRef.current && datepickerRef.current.openCalendar();
        } catch (e) {}
    };

    return (
        <Box display='flex'>
            <DatePicker
                ref={datepickerRef}
                containerStyle={{
                    color: 'black',
                    width: '100%',
                }}
                format='DD/MM/YYYY'
                inputClass={classes?.containerSelect}
                value={internalValue}
                onChange={handleChange}
                placeholder={placeHolder}
                range
                closeOnSelect={false}
                stayOpen
                plugins={[<DatePanel sort='date' />]}
            />
            <img
                className={classes?.iconCalender}
                src={icons?.dateIcon}
                onClick={() => {
                    if (datepickerRef.current) {
                        datepickerRef.current.openCalendar();
                    }
                }}
            />
        </Box>
    );
};

export { RangeDatePicker };
