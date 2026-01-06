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
                // Chỉ mở calendar khi đã chọn đủ 2 ngày (hoàn thành range)
                try {
                    datepickerRef.current && datepickerRef.current.openCalendar();
                } catch (e) {}
            } else if (val.length === 0) {
                onChange?.([]);
            }
        } else if (!val) {
            onChange?.([]);
        }
    };

    const handleClear = () => {
        setInternalValue([]);
        onChange?.([]);
        // Đóng calendar nếu đang mở
        try {
            if (datepickerRef.current) {
                datepickerRef.current.closeCalendar();
            }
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

                    {internalValue && Array.isArray(internalValue) && internalValue.length > 0 && (
                        <Box
                            className='clear-value'
                            style={{
                                position: 'absolute',
                                right: '40px',
                                top: '11px',
                                zIndex: 1,
                                cursor: 'pointer',
                            }}
                            onClick={handleClear}
                        >
                            <svg height="20" width="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false" className="css-8mmkcg">
                                <path
                                    d="M14.348 14.849c-0.469 0.469-1.229 0.469-1.697 0l-2.651-3.030-2.651 3.029c-0.469 0.469-1.229 0.469-1.697 0-0.469-0.469-0.469-1.229 0-1.697l2.758-3.15-2.759-3.152c-0.469-0.469-0.469-1.228 0-1.697s1.228-0.469 1.697 0l2.652 3.031 2.651-3.031c0.469-0.469 1.228-0.469 1.697 0s0.469 1.229 0 1.697l-2.758 3.152 2.758 3.15c0.469 0.469 0.469 1.229 0 1.698z"
                                    fill="rgba(204, 204, 204, 1)"
                                />
                            </svg>
                        </Box>
                    )}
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
            {
                isError && (
                    <FormHelperText className={classes?.textErrorForm}>
                        {isError && (error?.message || error)}
                    </FormHelperText>
                )
            }
        </Box>
    );
};

export { RangeDatePicker };
