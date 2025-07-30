import * as moment from 'moment';
import * as React from 'react';
import {useState} from 'react';
import {
    Box, Grid, Typography,FormControl
} from '@material-ui/core';
import DatePicker from 'react-multi-date-picker';
import clsx from 'clsx';
// import { useController } from 'react-hook-form';

import useStyles from './styles';

function DatePickerCustom(props) {
    const {
        name, label, inputValue, minDate, maxDate, disabled,value,
        title, customPosition,isDisableFullWidth, defaultValue,onChange,
        require, error, control,customFormat,onlyMonthPicker, valueInput,
        ...otherProps
    } = props;
    // const {
    //     field: { ref, ...inputProps },
    //     fieldState: { invalid, isTouched, isDirty },
    //     formState: { touchedFields, dirtyFields }
    // } = useController({
    //     name,
    //     control,
    //     value,
    //     rules: { required: false },
    //     defaultValue: new Date (defaultValue),
    // });
    const classes = useStyles();
    const DateConfig = new Date();
    const [valueDate,setValueDate] = useState(DateConfig);
    const monthLanguage = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    const weekLanguage = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const formatDateTime = () => {
        if (customFormat && customFormat === 'YYYY/MM/DD') {
            return `Hôm nay ${DateConfig.getFullYear()}/${DateConfig.getMonth() + 1}/${DateConfig.getDate()}`;
        }
        if (customFormat && customFormat === 'DD/MM/YYYY') {
            return `Hôm nay ${DateConfig.getDate()}/${DateConfig.getMonth() + 1}/${DateConfig.getFullYear()}`;
        }
        if (customFormat && customFormat === 'MM/DD/YYYY') {
            return `Hôm nay ${DateConfig.getMonth() + 1}/${DateConfig.getDate()}/${DateConfig.getFullYear()}`;
        }
        return `Hôm nay ${DateConfig.getDate()}/${DateConfig.getMonth() + 1}/${DateConfig.getFullYear()}`;
    };
    return (
        <FormControl
            className={classes.formControlStyle}
            fullWidth={!isDisableFullWidth}
        >
            {require ? (
                <Box display="flex">
                    <Typography
                        className={classes.titleVertical}
                    >{title}</Typography>
                    <Typography className={classes.required}>*</Typography>
                </Box>
            )
                : (
                    <Typography className={classes.titleVertical}
                    >{title}</Typography>
                )}
            <Box className={classes.formContainer}
            >
                {onChange && onChange ?  
                    <DatePicker
                        calendarPosition={customPosition || 'bottom-center'}
                        format={!onlyMonthPicker && customFormat }
                        value= {valueDate}
                        inputClass={clsx(classes.rootInput,
                            { [classes.inputStyle]: disabled })}
                        containerClassName={classes.container}
                        className={classes.calender}
                        minDate={minDate}
                        arrow={false}
                        type = 'button'
                        inputMode="decimal"
                        disabled={disabled}
                        defaultValue={defaultValue}
                        months={monthLanguage}
                        weekDays={weekLanguage}
                        hideOnScroll
                        fixMainPosition
                        onlyMonthPicker={onlyMonthPicker}
                        name={name}
                        // {...inputProps}
                        onChange={(val) => {onChange(val);setValueDate(val);}}
                    /> : 
                    <DatePicker
                        calendarPosition={customPosition || 'bottom-center'}
                        format={!onlyMonthPicker && customFormat }
                        inputClass={clsx(classes.rootInput,
                            { [classes.inputStyle]: disabled })}
                        containerClassName={classes.container}
                        className={classes.calender}
                        minDate={minDate}
                        arrow={false}
                        type = 'button'
                        inputMode="decimal"
                        disabled={disabled}
                        months={monthLanguage}
                        weekDays={weekLanguage}
                        hideOnScroll
                        fixMainPosition
                        onlyMonthPicker={onlyMonthPicker}
                        name={name}
                        // {...inputProps}
                        // onChange={(val) => onChange(val)}
                    />
                }
               
            </Box>
        </FormControl>


    );
}

export default DatePickerCustom;
