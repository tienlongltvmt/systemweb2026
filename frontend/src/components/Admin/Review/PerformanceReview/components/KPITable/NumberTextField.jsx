import React from 'react';
import { Box, TextField, Typography } from '@material-ui/core';
import { useController } from 'react-hook-form';

// Component wrapper đơn giản chỉ dùng cho ZoneLeft
const NumberTextField = ({ name, control, error, type = 'number', center, placeholder = '', disabled = false, clearErrors, watch, defaultValue = '' }) => {
    const {
        field: { ref, onChange, value, ...inputProps },
        fieldState,
    } = useController({
        name,
        control,
        defaultValue,
    });

    // Ưu tiên dùng error từ props, nếu không có thì dùng fieldState.error
    const finalError = error || fieldState.error;
    
    const isError = Boolean(finalError);
    
    // react-hook-form error có thể là object với message hoặc string
    const errorMessage = typeof finalError === 'string' 
        ? finalError 
        : finalError?.message || '';

    return (
        <Box style={{ width: '100%' }}>
            <Box
                style={{
                    width: '100%',
                    border: isError ? '1px solid #f44336' : '1px solid #e3e3e3',
                    borderRadius: 8,
                    backgroundColor: disabled ? '#F5F6F8' : '#FFFFFF',
                    minHeight: 32,
                    height: 32,
                    padding: '0px 8px',
                    display: 'flex',
                    alignItems: 'center',
                }}
                onFocus={(e) => {
                    if (!isError) {
                        e.currentTarget.style.borderColor = '#80AFD7';
                    }
                }}
                onBlur={(e) => {
                    if (!isError) {
                        e.currentTarget.style.borderColor = disabled ? '#e3e3e3' : '#e3e3e3';
                    }
                }}
            >
                <TextField
                    {...inputProps}
                    inputRef={ref}
                    type={type}
                    placeholder={placeholder}
                    error={isError}
                    disabled={disabled}
                    fullWidth
                    value={value}
                    onChange={(e) => {
                        let inputValue = e.target.value;
                        
                        // Với type='text', luôn cho phép nhập (không validate số)
                        if (type === 'text') {
                            onChange(e);
                            // Clear error khi người dùng nhập
                            if (clearErrors && finalError) {
                                clearErrors(name);
                            }
                            return;
                        }
                        
                        // Với type='number', validate số dương
                        // Chặn số âm ngay từ đầu - loại bỏ dấu trừ nếu có
                        if (inputValue.includes('-')) {
                            inputValue = inputValue.replace(/-/g, '');
                            // Tạo event mới với giá trị đã loại bỏ dấu trừ
                            const newEvent = {
                                ...e,
                                target: {
                                    ...e.target,
                                    value: inputValue
                                }
                            };
                            // Cập nhật giá trị input
                            e.target.value = inputValue;
                            // Gọi onChange với giá trị mới
                            onChange(newEvent);
                            return;
                        }
                        
                        // Cho phép rỗng (để xóa)
                        if (inputValue === '') {
                            onChange(e);
                            if (clearErrors) {
                                clearErrors(name);
                            }
                            return;
                        }
                        
                        // Validate số dương và số thập phân
                        // Cho phép: số dương, số thập phân (ví dụ: 0.5, 1, 1.5, 10.25)
                        // Không cho phép: số âm, chữ cái, ký tự đặc biệt, số 0
                        // Regex cho phép: số nguyên dương hoặc số thập phân dương (bắt đầu từ 0. hoặc số >= 1)
                        // Cho phép "0." trong quá trình nhập để người dùng có thể nhập số thập phân
                        const numberRegex = /^(0(\.[0-9]*)?|[1-9][0-9]*(\.[0-9]*)?)$/;
                        
                        if (numberRegex.test(inputValue)) {
                            // Cho phép "0." trong quá trình nhập
                            if (inputValue === '0.' || inputValue === '0') {
                                onChange(e);
                                if (clearErrors && finalError) {
                                    clearErrors(name);
                                }
                            } else {
                                const numValue = parseFloat(inputValue);
                                // Chỉ cho phép số dương (lớn hơn 0)
                                if (numValue > 0) {
                                    onChange(e);
                                    // Clear error khi người dùng nhập
                                    if (clearErrors && finalError) {
                                        clearErrors(name);
                                    }
                                }
                            }
                        }
                        // Nếu không match regex, không cập nhật giá trị (giữ nguyên giá trị cũ)
                    }}
                    onKeyDown={(e) => {
                        // Chặn phím dấu trừ và phím số âm
                        if (e.key === '-' || e.key === 'Minus') {
                            e.preventDefault();
                            return false;
                        }
                    }}
                    InputProps={{
                        disableUnderline: true,
                        style: {
                            fontSize: 14,
                            fontFamily: 'Inter',
                            cursor: disabled ? 'not-allowed' : 'text',
                        },
                        inputProps: {
                            style: {
                                textAlign: center ? 'center' : 'left',
                            },
                            min: 0,
                            step: 'any',
                        },
                    }}
                    style={{
                        border: 'none',
                    }}
                />
            </Box>
            {isError && errorMessage && (
                <Typography
                    component="div"
                    style={{
                        color: '#f44336',
                        fontSize: '12px',
                        marginTop: '4px',
                        marginLeft: '4px',
                        lineHeight: '1.4',
                    }}
                >
                    {errorMessage}
                </Typography>
            )}
        </Box>
    );
};

export default NumberTextField;






