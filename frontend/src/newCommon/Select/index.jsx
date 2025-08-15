import React from 'react';
import ReactSelect from 'react-select';
import clsx from 'clsx';
import './index.scss';

const Select = ({
    options,
    value,
    onChange,
    name,
    placeholder = '',
    disabled = false,
    appendStyle,
    ...rest
}) => {
    const selectedOption = options.find((opt) => opt.value === value) || null;

    const handleChange = (selected) => {
        onChange && onChange(selected ? selected.value : null);
    };

    return (
        <div className={clsx('custom-select-container', appendStyle)}>
            <ReactSelect
                options={options}
                value={selectedOption}
                onChange={handleChange}
                placeholder={placeholder}
                isDisabled={disabled}
                classNamePrefix='custom-select'
                {...rest}
            />
        </div>
    );
};

export default Select;
