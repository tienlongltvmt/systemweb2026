import React, { useRef, useState } from 'react';
import ReactSelect from 'react-select';
import clsx from 'clsx';
import { useController } from 'react-hook-form';
import './index.scss';
import { colors } from '@constants/colors';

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
    // React Hook Form props
    control,
    register,
    error,
    require,
    requireSignal,
    label,
    menuPlacement,
    selectStyles = {},
    // ...rest
    ...rest
}) => {
    // Sử dụng useController nếu có control (react-hook-form)
    const useControllerResult = control && name ? useController({
        name,
        control,
        rules: { required: require || requireSignal },
    }) : null;

    const [menuPlacementState, setMenuPlacementState] = useState('auto');
    const selectRef = useRef(null);

    // Lấy field và fieldState từ useController nếu có
    const field = useControllerResult?.field;
    const fieldState = useControllerResult?.fieldState;
    
    // Xác định giá trị và onChange function
    const finalValue = field ? field.value : value;
    const finalOnChange = field ? field.onChange : onChange;
    const finalName = field ? field.name : name;
    const finalRef = field ? field.ref : selectRef;
    
    // Xác định trạng thái lỗi
    const finalError = fieldState?.error || error;
    const isError = Boolean(finalError);

    const selectedOption = finalValue && typeof finalValue === 'object' && finalValue.label && (finalValue.value !== undefined) 
        ? finalValue 
        : (finalValue ? options.find((opt) => opt.value === finalValue) || null : null);

    const handleChange = (selected) => {
        // selected có thể là null khi user clear selection
        finalOnChange && finalOnChange(selected);
    };

    const handleInputChange = (inputValue, { action }) => {
        if (action === 'input-change' && onInputChange) {
            onInputChange(inputValue);
        }
    };

    const containerStyle = {
      width: typeof width === 'string' ? width : `${width}px`,
    };

    // Create a style object for the ReactSelect component
    const defaultStyles  = {
        control: (provided, state) => ({
            ...provided,
            minHeight: height ? `${height}px` : '36px',
            height: typeof height === 'string' ? height : `${height}px`,
            borderColor: isError ? colors.redC1 : '#D8D8D8',
            '&:hover': {
                borderColor: isError ? colors.redC1 : '#D8D8D8',
            },
        }),
        menu: (provided, state) => ({
            ...provided,
            border: '1px solid #D8D8D8',
            borderRadius: 5,
            zIndex: 9999,
        }),
    };

    const handleMenuOpen = () => {
        if(menuPlacement) return;
        const controlEl = selectRef.current?.controlRef;
        if(controlEl){
            const rect = controlEl.getBoundingClientRect();
            const spaceBelow = window.innerHeight - rect.bottom;
            const spaceAbove = rect.top;

            if (spaceBelow < 200 && spaceAbove > spaceBelow) {
                setMenuPlacementState('top');
            } else {
                setMenuPlacementState('bottom');
            }
        }
    };

    return (
        <div className={clsx('custom-select-container', appendStyle)} style={containerStyle}>
            {/* Hiển thị label nếu có */}
            {label && (
                <div style={{ marginBottom: '12px' }}>
                    <span style={{ 
                        fontSize: '14px', 
                        fontWeight: '500', 
                        color: '#333',
                        marginRight: require || requireSignal ? '4px' : '0'
                    }}>
                        {label}
                    </span>
                    {(require || requireSignal) && (
                        <span style={{ color: '#ee0000' }}>*</span>
                    )}
                </div>
            )}
            
            <ReactSelect
                options={options || []}
                value={selectedOption}
                onChange={handleChange}
                onInputChange={handleInputChange}
                placeholder={placeholder}
                isDisabled={disabled}
                isLoading={isLoading}
                menuPlacement={menuPlacement || menuPlacementState}
                onMenuOpen={handleMenuOpen}
                isSearchable={isSearchable}
                isClearable={isClearable}
                classNamePrefix='custom-select'
                noOptionsMessage={() => isLoading ? 'Đang tìm kiếm...' : 'Không tìm thấy kết quả'}
                name={finalName}
                ref={finalRef}
                styles={{
                    ...defaultStyles,
                    ...selectStyles,
                }}
                {...rest}
            />
            
            {/* Hiển thị lỗi nếu có */}
            {isError && (
                <div style={{ 
                    color: colors.redC1, 
                    fontSize: '12px', 
                    marginTop: '8px',
                    lineHeight: '150%',
                    fontWeight: 500,
                }}>
                    {finalError.message || 'Trường này là bắt buộc'}
                </div>
            )}
        </div>
    );
};

export default Select;
