import * as React from 'react';
import { useRef, useState } from 'react';
import DatePicker, { DateObject } from 'react-multi-date-picker';
import DatePanel from 'react-multi-date-picker/plugins/date_panel';
import useStyles from './styles';
import { icons } from '@assets/index';
import { Box, Typography } from '@material-ui/core';

const RangeDateCustomize = (props) => {
    const { onChange, value = [], placeHolder } = props;
    const datepickerRef = useRef(null);
    const classes = useStyles();

    const [error, setError] = useState(false);

    const handleDateChange = (dates) => {
        // Khi clear toàn bộ
        if (!dates || (Array.isArray(dates) && dates.length === 0)) {
            setError(false);
            onChange?.([]);
            return;
        }

        // Nếu chọn 1 ngày (chưa chọn end)
        if (!Array.isArray(dates)) {
            setError(false);
            onChange?.([dates]);
            return;
        }

        let [start, end] = dates;

        // Nếu chưa chọn end
        if (!end) {
            setError(false);
            onChange?.([start]);
            return;
        }

        const startDate = new DateObject(start);
        const endDate = new DateObject(end);

        // Nếu chọn sai thứ tự
        if (startDate > endDate) {
            setError(true);
            onChange?.([start]);
            return;
        }

        setError(false);
        onChange?.([start, end]);
    };

    const hasValue = Array.isArray(value) ? value.length > 0 : Boolean(value);

    return (
        <Box>
            <Box position='relative'>
                <DatePicker
                    ref={datepickerRef}
                    containerStyle={{ color: 'black', width: '100%' }}
                    format="DD/MM/YYYY"
                    inputClass={classes?.containerSelect}
                    value={value}
                    onChange={handleDateChange}
                    placeholder={placeHolder}
                    range
                    plugins={[<DatePanel />]}
                    editable={false}
                />
                {hasValue && (
                    <Box
                        position='absolute'
                        top={10}
                        right={40}
                        zIndex={10}
                        onClick={() => { setError(false); onChange?.([]); }}
                        style={{ cursor: 'pointer' }}
                        role="button"
                        aria-label="Clear date range"
                        tabIndex={0}
                    >
                        <svg height="20" width="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false" class="css-8mmkcg">
                            <path d="M14.348 14.849c-0.469 0.469-1.229 0.469-1.697 0l-2.651-3.030-2.651 3.029c-0.469 0.469-1.229 0.469-1.697 0-0.469-0.469-0.469-1.229 0-1.697l2.758-3.15-2.759-3.152c-0.469-0.469-0.469-1.228 0-1.697s1.228-0.469 1.697 0l2.652 3.031 2.651-3.031c0.469-0.469 1.228-0.469 1.697 0s0.469 1.229 0 1.697l-2.758 3.152 2.758 3.15c0.469 0.469 0.469 1.229 0 1.698z" fill="rgba(204, 204, 204, 1)"></path>
                        </svg>
                    </Box>
                )}
                <img
                    className={classes?.iconCalender}
                    src={icons?.CalendarMinimalistic}
                    onClick={() => datepickerRef.current?.openCalendar()}
                />
            </Box>
            {error && (
                <Typography
                    variant="caption"
                    style={{
                        color: '#ee0000',
                        fontSize: 12,
                        fontStyle: 'normal',
                    }}
                >
                    Giá trị không hợp lệ
                </Typography>
            )}
        </Box>
    );
};

export { RangeDateCustomize };
