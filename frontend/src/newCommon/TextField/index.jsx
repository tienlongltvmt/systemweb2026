import React, { useEffect, useState } from 'react';
import './index.scss';
import clsx from 'clsx';
import { INPUT_SIZE, INPUT_TYPE } from './constants';
import { useController } from 'react-hook-form';
import { colors } from '@constants/colors';
import icons from '@assets/icon';

export default function TextField({
    label,
    value,
    onChange,
    name,
    placeholder,
    error,
    type = INPUT_TYPE.TEXT,
    disabled = false,
    appendStyle,
    maxLength,
    requiredLabel,
    showClear = true,
    showSearchIcon = false,
    size = INPUT_SIZE.DEFAULT,
    customWidth,
    // New props for form integration (optional)
    control,
    require = false,
    handleOnChange,
    textDefault,
    height,
    onBlur,
    iconLeft,
    iconRight,
    ...rest
}) {
    const [touched, setTouched] = useState(false);
    const [localValue, setLocalValue] = useState(textDefault || value || '');
    // Use react-hook-form controller if control is provided
    const controller = control ? useController({
        name,
        control,
        rules: { required: require },
        defaultValue: textDefault || value || '',
    }) : null;
    const [showPassword, setShowPassword] = useState(INPUT_TYPE.PASSWORD);

    const fieldValue = control ? controller?.field?.value : localValue;
    const fieldError = control ? controller?.fieldState?.error : error;

    // Chuẩn hoá thông báo lỗi thành chuỗi để tránh render object
    const errorMessage = fieldError?.message ?? (
        typeof error === 'string' || typeof error === 'number'
            ? String(error)
            : (error && typeof error === 'object'
                ? (error.message || error.type || '')
                : '')
    );

    // // Sync external value/textDefault into local state when not using react-hook-form
    useEffect(() => {
        if (!control) {
            const incoming = (textDefault ?? value ?? '');
            setLocalValue(incoming);
        }
    }, [textDefault, value, control]);

    const handleChange = (e) => {
        const newValue = e.target.value;

        if (control && controller) {
            controller.field.onChange(newValue);
        } else {
            setLocalValue(newValue);
        }

        // Call custom onChange handler
        if (handleOnChange) {
            handleOnChange(name, newValue);
        }

        // Call original onChange if provided
        if (onChange) {
            onChange(newValue);
        }
    };

    const handleBlur = () => {
        const trimmedValue = fieldValue?.trim() || '';

        if (control && controller) {
            controller.field.onChange(trimmedValue); // cập nhật lại vào form
            controller.field.onBlur();
        } else {
            setLocalValue(trimmedValue); // cập nhật state local
        }

        setTouched(true);

        if (onBlur) {
            onBlur(trimmedValue);
        }
    };

    const handleClear = () => {
        const emptyValue = '';

        if (control && controller) {
            controller.field.onChange(emptyValue);
        } else {
            setLocalValue(emptyValue);
        }

        if (handleOnChange) {
            handleOnChange(name, emptyValue);
        }

        if (onChange) {
            onChange(emptyValue);
        }
    };

    const handleShowPassword = () => {
        if (showPassword == INPUT_TYPE.PASSWORD) {
            setShowPassword(INPUT_TYPE.TEXT);
        } else {
            setShowPassword(INPUT_TYPE.PASSWORD);
        }
    }

    // Show error when: touched OR when there's an error (for immediate validation on submit)
    const shouldShowError = Boolean((touched || fieldError || error) && errorMessage);
    return (
        <div
            className={clsx('custom-textfield', size, appendStyle)}
            style={customWidth ? { width: customWidth } : undefined}
        >
            {label && (
                <label htmlFor={name}>
                    {label}
                    {(requiredLabel || require) && <span className='required-star'>*</span>}
                </label>
            )}
            <div className='input-wrapper'>
                {showSearchIcon && (
                    <span className='search-icon'>
                        <img src={icons.magnifer} alt='search' />
                    </span>
                )}
                {iconLeft && (
                    <span className='search-icon'>
                        <img src={iconLeft} alt='search' width={24} height={24} />
                    </span>
                )}
                <input
                    id={name}
                    name={name}
                    value={fieldValue}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder={placeholder}
                    type={type == INPUT_TYPE.PASSWORD ? showPassword : type}
                    disabled={disabled}
                    maxLength={maxLength}
                    className={clsx({
                        'input-error': shouldShowError, 'has-search-icon': showSearchIcon ||
                            iconLeft, 'has-search-icon-right': iconRight
                    })}
                    style={{
                        height: height ? `${height}px` : 'auto',
                        width: customWidth ? `${customWidth}px` : '100%'
                    }}
                    {...rest}
                />

                {showClear && fieldValue && !disabled && (
                    <span className='clear-icon' onClick={handleClear}>
                        &#10006;
                    </span>
                )}
                {iconRight && (
                    <span className='search-icon-right'
                        onClick={type == INPUT_TYPE.PASSWORD ? handleShowPassword : undefined}>
                        <img src={iconRight} alt='search' width={24} height={24} />
                    </span>
                )}
            </div>

            {shouldShowError && (
                <div style={{
                    color: colors.redC1,
                    fontSize: '12px',
                    marginTop: '-4px',
                    lineHeight: '150%',
                    fontWeight: 500,
                }}>
                    {errorMessage}
                </div>
            )}
        </div>
    );
}
