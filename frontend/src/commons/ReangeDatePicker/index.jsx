import * as React from 'react';
import { useState, useEffect } from 'react';
import DatePicker from 'react-multi-date-picker';
import DatePanel from 'react-multi-date-picker/plugins/date_panel';
import useStyles from './styles';
import { icons } from '@assets/index';
import { Box, Typography, FormHelperText } from '@material-ui/core';

const RangeDatePicker = ({ onChange, value, placeHolder, title, labelMarginBottom = 8, require = false, titleStyle = {}, error, editable = true }) => {
    const datepickerRef = React.useRef(null);
    const classes = useStyles();

    const [internalValue, setInternalValue] = useState(value || []);
    const isError = Boolean(error);

    useEffect(() => {
        setInternalValue(value || []);
    }, [value]);

    const handleChange = (val) => {
        setInternalValue(val);
        if (Array.isArray(val)) {
            if (val.length === 2) {
                onChange?.(val);
            } else if (val.length === 0) {
                onChange?.([]);
            }
        } else if (!val) {
            onChange?.([]);
        }
        try {
            datepickerRef.current && datepickerRef.current.openCalendar();
        } catch (e) {}
    };

    return (
        <Box>
            {title && (
                <Typography
                    style={{
                        fontWeight: 500,
                        color: '#151515',
                        fontSize: 14,
                        marginBottom: labelMarginBottom,
                        ...titleStyle,
                    }}
                >
                    {title}
                    {require && <span style={{ color: '#EE0000' }}> *</span>}
                </Typography>
            )}
            <Box display='flex'>
                <Box style={{position: 'relative', width: '100%'}}>
                    <DatePicker
                        ref={datepickerRef}
                        containerStyle={{
                            width: '100%',
                        }}
                        format='DD/MM/YYYY'
                        inputClass={`${classes?.containerSelect} ${isError ? classes?.containerSelectError : ''}`}
                        value={internalValue}
                        onChange={handleChange}
                        placeholder={placeHolder}
                        range
                        closeOnSelect={false}
                        stayOpen
                        editable={editable}
                        plugins={[<DatePanel sort='date' />]}
                    />
                    <img
                        className={classes?.iconCalender}
                        src={icons?.CalendarMinimalistic}
                        onClick={() => {
                            if (datepickerRef.current) {
                                datepickerRef.current.openCalendar();
                            }
                        }}
                    />
                </Box>
            </Box>
            <FormHelperText className={classes?.textErrorForm}>
                {isError && (error?.message || error)}
            </FormHelperText>
        </Box>
    );
};

export { RangeDatePicker };
