import { Box, FormHelperText, FormControl, Typography } from '@material-ui/core';
import clsx from 'clsx';
import * as React from 'react';
import { useMemo, memo } from 'react';
import ReactNumeric from 'react-numeric';
import * as _ from 'lodash';
import useStyles from './styles';
import { useController } from 'react-hook-form';

function NumericInputField(props) {
    const {
        id,
        title,
        defaultValue,
        placeholder,
        readOnly,
        value,
        name,
        fullWidth,
        type,
        require,
        isNoLabel,
        handleOnChange,
        control,
        error,
        isInteger,
        decimalPlaces,
        disabled,
        styleInput,
        requireSignal,
        idError,
        modifyValueOnWheel = false,
        styleTitle,
        blockZero = false,
        onBlurProps,
    } = props;
    const classes = useStyles();
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        name,
        control,
        defaultValue: defaultValue || '',
        rules: { required: require || requireSignal },
    });
    const isError = Boolean(error);

    // const handleChange = (event, data) => {
    //     const valueInput = event.nativeEvent.data || data; //nativeEvent ????
    //     const ConvertVal = String(valueInput).replace(/[^0-9]/g, '');
    //     handleOnChange(name, Number(ConvertVal));
    //     return valueInput;
    // };

      // 🧩 CHẶN PHÍM 0 NGAY TỪ LÚC GÕ
    const handleKeyDown = (e) => {
        
        if (!blockZero) return; // nếu không bật thì bỏ qua
        const key = e.key;
        const selectionStart = e.target.selectionStart;
        const currentValue = e.target.value;

        // nếu người dùng gõ phím "0" khi input đang trống -> ngăn nhập
        if (key === '0' && selectionStart === 0 ) {
            e.preventDefault();
        }
        if (key === 'Enter' && onBlurProps) {
            e.preventDefault();
            handleBlur(e);
        }
    };

    // 🧩 XỬ LÝ KHI THAY ĐỔI GIÁ TRỊ
    const handleChange = (event, val) => {
        const raw = String(val || '').replace(/[^0-9]/g, '');
        if (raw.length > 10) return;

        // ✅ Nếu blockZero bật → chặn nhập 0 hoặc các chuỗi bắt đầu bằng 0
        if (blockZero) {
            if (raw === '0' || /^0\d+/.test(raw)) {
                return; // không cập nhật form
            }
        }

        // ✅ Cập nhật form bình thường nếu hợp lệ
        inputProps.onChange?.(val);
    };

    const handleBlur = (event) => {
    inputProps.onBlur?.(); // gọi react-hook-form báo là đã touch field
    if (onBlurProps) {
        onBlurProps(event); // callback custom nếu có
    }
};


    return (
        <>
            <FormControl fullWidth className={classes.formControlStyle}>
                {!isNoLabel ? (
                    require ? (
                        <Box display='flex'>
                            <Typography className={classes.titleVertical} style={styleTitle}>
                                {title}
                            </Typography>
                            <Typography className={classes.required}> &nbsp; *</Typography>
                        </Box>
                    ) : (
                        <Box className={classes.titleField} style={styleTitle}>
                            <Box className={classes.title}>{title}</Box>
                        </Box>
                    )
                ) : null}
                <Box
                    className={classes.container}
                    onDragStart={(e) => {
                        e.preventDefault();
                        return false;
                    }}
                    onDrop={(e) => {
                        e.preventDefault();
                        return false;
                    }}
                >
                    <ReactNumeric
                        style={styleInput}
                        placeholder={require && isNoLabel ? `${placeholder} *` : placeholder}
                        className={clsx(
                            classes.blockInput,
                            { [classes.blockInputError]: !readOnly && isError },
                            { [classes.blockInputDisable]: readOnly }
                        )}
                        readOnly={Boolean(readOnly)}
                        decimalCharacter='.'
                        digitGroupSeparator=','
                        overrideMinMaxLimits='ignore'
                        decimalPlaces={decimalPlaces}
                        integer={isInteger || false}
                        minimumValue='0'
                        // onChange={(event, val) => {
                        //     if (handleOnChange) handleChange(event, val);
                        //     inputProps.onChange(event);
                        // }}
                        // onChange={(event, val) => {
                        //     const raw = String(val || '').replace(/[^0-9]/g, '');
                        //     if (raw.length > 10) return; // dừng lại: không cập nhật lên form
                        //     console.log(typeof raw, 'rawraw')
                        //     // if (raw === '0' || /^0\d+/.test(raw)) {
                        //     //     return; // Không cập nhật state -> input không thay đổi
                        //     // }
                        //     inputProps.onChange(val);    // cập nhật giá trị hợp lệ
                        // }}
                        onKeyDown={handleKeyDown}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        disabled={disabled}
                        modifyValueOnWheel={modifyValueOnWheel}
                        value={inputProps.value || defaultValue}
                    />
                </Box>
                <FormHelperText className={classes.textErrorForm} id={idError}>
                    {isError && error?.message}
                </FormHelperText>
            </FormControl>
        </>
    );
}
export default memo(NumericInputField);
