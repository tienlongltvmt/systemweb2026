import React, { useState } from 'react';
import './index.scss';
import clsx from 'clsx';
import { INPUT_SIZE, INPUT_TYPE } from './constants';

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
    ...rest
}) {
    const [touched, setTouched] = useState(false);

    const handleChange = (e) => {
        onChange && onChange(e.target.value);
    };

    const handleBlur = () => {
        setTouched(true);
    };

    const handleClear = () => {
        onChange && onChange('');
    };

    const shouldShowError = touched && error && !value;

    return (
        <div
            className={clsx('custom-textfield', size, appendStyle)}
            style={customWidth ? { width: customWidth } : undefined}
        >
            {label && (
                <label htmlFor={name}>
                    {label}
                    {requiredLabel && <span className='required-star'>*</span>}
                </label>
            )}

            <div className='input-wrapper'>
                <input
                    id={name}
                    name={name}
                    value={value}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder={placeholder}
                    type={type}
                    disabled={disabled}
                    maxLength={maxLength}
                    className={clsx({ 'input-error': shouldShowError })}
                    {...rest}
                />

                {showClear && value && !disabled && (
                    <span className='clear-icon' onClick={handleClear}>
                        &#10006;
                    </span>
                )}
            </div>

            {shouldShowError && <div className='error-text'>{error}</div>}
        </div>
    );
}
