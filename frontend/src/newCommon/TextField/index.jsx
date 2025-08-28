import React, { useState } from 'react';
import './index.scss';
import clsx from 'clsx';
import { INPUT_SIZE, INPUT_TYPE } from './constants';
import { useController } from 'react-hook-form';
import { colors } from '@constants/colors';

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
    size = INPUT_SIZE.DEFAULT,
    customWidth,
    // New props for form integration (optional)
    control,
    require = false,
    handleOnChange,
    textDefault,
    height,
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

    const fieldValue = control ? controller?.field?.value : localValue;
    const fieldError = control ? controller?.fieldState?.error : error;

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
        setTouched(true);
        if (control && controller) {
            controller.field.onBlur();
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

    // Show error when: touched OR when there's an error (for immediate validation on submit)
    const shouldShowError = (touched || fieldError || error) && (fieldError || error) && !fieldValue;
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
                <input
                    id={name}
                    name={name}
                    value={fieldValue}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder={placeholder}
                    type={type}
                    disabled={disabled}
                    maxLength={maxLength}
                    className={clsx({ 'input-error': shouldShowError })}
                    style={{ height: height ? `${height}px` : 'auto' }}
                    {...rest}
                />

                {showClear && fieldValue && !disabled && (
                    <span className='clear-icon' onClick={handleClear}>
                        &#10006;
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
                    {fieldError?.message || error}
                </div>
            )}
        </div>
    );
}
