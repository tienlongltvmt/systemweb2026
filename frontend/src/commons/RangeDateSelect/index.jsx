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

    return (
        <Box style={{ position: 'relative' }}>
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
            <img
                className={classes?.iconCalender}
                src={icons?.CalendarMinimalistic}
                onClick={() => datepickerRef.current?.openCalendar()}
            />
            {error && (
                <Typography
                    variant="caption"
                    style={{
                        color: 'red',
                        position: 'absolute',
                        bottom: -18,
                        left: 4,
                        fontSize: 12,
                    }}
                >
                    Giá trị không hợp lệ
                </Typography>
            )}
        </Box>
    );
};

export { RangeDateCustomize };
