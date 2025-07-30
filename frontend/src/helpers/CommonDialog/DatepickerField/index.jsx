import React from 'react';
import { colors } from '@constants/colors';
import { FormControl ,Select ,TextField,
    FormHelperText ,InputLabel, Box} from '@material-ui/core';

import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';
import DialogComponent from '@helpers/DialogComponent';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import DatePicker from 'react-multi-date-picker';
import clsx from 'clsx';
import {useState} from 'react';
import TimePicker from 'react-multi-date-picker/plugins/time_picker';
import iconDate from '@assets/icon/iconDate.svg';
function DatePickerHelper (props) {
    const classes = useStyles();
    const {content, icon, onClick, minDate,onlyMonthPicker,customLabel,label,
        customFormat,disabled,defaultValue, name,onChange,selectTimeStamp,length,
        onCloseDialog, customPosition } = props;
    const monthLanguage = ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];
    const weekLanguage = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
   
    const [valueDate,setValueDate] = useState(new Date());
    const plugIn =() => {
        if (selectTimeStamp) {
            return [<TimePicker position="bottom" hideSeconds />];
        }
        return[];
    };

    // inputRef, onClick    get from dataPicker component props
    const TextFieldComp = ({
        InputProps,
        disabled,
        error,
        helperText,
        onChange,
        value,
    }) => (
        <TextField
            InputProps={InputProps}
            disabled={disabled}
            error={error}
            helperText={helperText}
            onChange={onChange}
            value={value}
        />
    );

    // Test datepicker with reack hook form 
    return (
        <>  

            {/* <fieldset className={classes.inputField}> */}
            <legend className={classes.titleLegend}>{customLabel}</legend>
            <DatePicker
                calendarPosition={customPosition || 'bottom-center'}
                format={!onlyMonthPicker && 'DD/MM/YYYY HH:mm' }
                value= {valueDate}
                render={<img src={iconDate} alt="" />}
                inputClass={clsx(classes.rootInput,
                    { [classes.inputStyle]: disabled })}
                containerClassName={classes.container}
                className={classes.calender}
                minDate={minDate}
                arrow={false}
                type='button'
                inputMode="decimal"
                disabled={disabled}
                defaultValue={defaultValue}
                months={monthLanguage}
                weekDays={weekLanguage}
                hideOnScroll
                fixMainPosition
                onlyMonthPicker={onlyMonthPicker}
                name={name}
                plugins={plugIn()}
                onChange={(val) => {setValueDate(val);}}
                TextFieldComponent={TextFieldComp}
            />
            {/* <Box>
                <img src={iconDate} alt="" />
            </Box> */}
            {/* </fieldset> */}
        </>
    );
}
export default compose(
    memo,
)(DatePickerHelper);