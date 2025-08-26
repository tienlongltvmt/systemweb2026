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
    onInputChange,
    isLoading = false,
    isSearchable = true,
    isClearable = false,
    width,
    height,
    ...rest
}) => {
    const selectedOption = value && typeof value === 'object' && value.label && (value.value !== undefined) ? value : (value ? options.find((opt) => opt.value === value) || null : null);

    const handleChange = (selected) => {
        // selected có thể là null khi user clear selection
        onChange && onChange(selected);
    };

    const handleInputChange = (inputValue, { action }) => {
        if (action === 'input-change' && onInputChange) {
            onInputChange(inputValue);
        }
    };

    const containerStyle = {
        width: typeof width === 'string' ? width : `${width}px`,
        height: typeof height === 'string' ? height : `${height}px`,
    };

    // Create a style object for the ReactSelect component
    const selectStyle = {
        control: (provided, state) => ({
            ...provided,
            height: height ? `${height}px` : 'auto',
            minHeight: height ? `${height}px` : '36px',
        }),
    };

    return (
        <div className={clsx('custom-select-container', appendStyle)} style={containerStyle}>
            <ReactSelect
                options={options || []}
                value={selectedOption}
                onChange={handleChange}
                onInputChange={handleInputChange}
                placeholder={placeholder}
                isDisabled={disabled}
                isLoading={isLoading}
                isSearchable={isSearchable}
                isClearable={isClearable}
                classNamePrefix='custom-select'
                noOptionsMessage={() => isLoading ? 'Đang tìm kiếm...' : 'Không tìm thấy kết quả'}
                styles={selectStyle}
                {...rest}
            />
        </div>
    );
};

export default Select;
