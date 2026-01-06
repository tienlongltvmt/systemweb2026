import { Box, CircularProgress, FormControl, FormHelperText, Typography } from '@material-ui/core';
import * as React from 'react';
import { useController } from 'react-hook-form';
import Select, { components } from 'react-select';
import useStyles from './styles';
import clsx from 'clsx';
import { colors } from '@constants/colors';
import { useTranslation } from 'react-i18next';
import { flushSync } from 'react-dom';
import { LOAD_MORE_THRESHOLD } from '@commons/Pagination/constants/pagination';

// Global scroll state Map để giữ vị trí scroll qua re-renders
const globalScrollStates = new Map();

// Keep these component overrides stable to avoid remounting the input (which can cause blur on typing)
const SingleValueWithTitle = (props) => {
	const { t } = useTranslation();
	const label = props?.data?.label;
	const newLabel = typeof label === 'string' ? label?.split('==') : [];
	const display = newLabel?.length > 0 ? t(newLabel[0]) : t(label);
	const desc = props?.data?.description ? t(props.data.description) : '';
	const title = desc ? `${display} - ${desc}` : display;
	return (
		<components.SingleValue {...props} title={title}>
			{props.children}
		</components.SingleValue>
	);
};

const MultiValueLabelWithTitle = (props) => {
	const { t } = useTranslation();
	const label = props?.data?.label;
	const newLabel = typeof label === 'string' ? label?.split('==') : [];
	const display = newLabel?.length > 0 ? t(newLabel[0]) : t(label);
	const desc = props?.data?.description ? t(props.data.description) : '';
	const title = desc ? `${display} - ${desc}` : display;
	return (
		<components.MultiValueLabel {...props} title={title}>
			{props.children}
		</components.MultiValueLabel>
	);
};

const ControlWithTitle = (props) => {
	const { t } = useTranslation();
	try {
		const values = props.getValue ? props.getValue() : [];
		const title = Array.isArray(values)
			? values
					.map((v) => {
						const label = v?.label;
						const newLabel = typeof label === 'string' ? label?.split('==') : [];
						const display = newLabel?.length > 0 ? t(newLabel[0]) : t(label);
						const desc = v?.description ? t(v.description) : '';
						return desc ? `${display} - ${desc}` : display;
					})
					.filter(Boolean)
					.join(', ')
			: '';
		const innerProps = { ...(props.innerProps || {}), title };
		return <components.Control {...props} innerProps={innerProps} />;
	} catch (e) {
		return <components.Control {...props} />;
	}
};

function SelectFieldSearch(props) {
    const {
        name,
        error,
        control,
        id,
        isLoadMore,
        checkBoxDepartment,
        value: externalValue, // SUAP-1568
        setValue,
        dataOption,
        label,
        placeholder,
        isNoLabel,
        isLoading,
        isSearching,
        require,
        isClearable = true,
        isDisable,
        isMulti,
        showCheckBox,
        onChangeSearch,
        handleFocus,
        handleChange,
        menuPosition,
        styles = {},
        onScroll,
        onBlur,
        titleClassName,
        labelMarginBottom = 0,
        inputMaxLength = 255,
        loadMore,
        hasMore,
        loadMoreThreshold = LOAD_MORE_THRESHOLD,
        showEndMessage = false,
        endOfListLabel = 'Đã tải hết dữ liệu',
        filterOption,
        hideDescription = false,
    } = props;
    const {
        field: { ref, value: controllerValue, ...inputProps }, // SUAP-1568
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        name,
        control,
        rules: { required: require },
        defaultValue: externalValue ?? null, // SUAP-1568
    });

    const { t } = useTranslation();
    const isError = Boolean(error);
    const classes = useStyles();

    // controlled input value for react-select to enforce external max length
    const [searchInput, setSearchInput] = React.useState('');
    
    // Local state để clear options ngay khi đang search (tránh hiển thị data cũ)
    const [isLocalSearching, setIsLocalSearching] = React.useState(false);
    
    // Reset isLocalSearching khi isSearching từ parent thay đổi hoặc khi có data mới
    React.useEffect(() => {
        if (!isSearching && dataOption && dataOption.length > 0) {
            setIsLocalSearching(false);
        }
    }, [isSearching, dataOption]);

    const defaultFilterOption = React.useCallback((option, rawInput) => {
        const input = rawInput.toLowerCase().trim();
        if (!input) return true;
        
        const label = option.label?.toLowerCase() || '';
        const description = option.data?.description?.toLowerCase() || '';
        
        // Match nếu input xuất hiện trong label hoặc description
        return label.includes(input) || description.includes(input);
    }, []);

    // Sử dụng filterOption từ props hoặc defaultFilterOption
    const effectiveFilterOption = filterOption || defaultFilterOption;

    // Get or create scroll state cho select này
    if (!globalScrollStates.has(name)) {
        globalScrollStates.set(name, { position: 0, prevLength: 0 });
    }
    const scrollState = globalScrollStates.get(name);

    // MenuList với scroll preservation
    const CustomMenuList = (props) => {
            const menuListRef = React.useRef(null);
            const scrollDivRef = React.useRef(null);
            const intervalRef = React.useRef(null);
            
            // Setup scroll handler
            React.useEffect(() => {
                if (!menuListRef.current) return;
                
                // Tìm scroll container
                const allDivs = menuListRef.current.querySelectorAll('div');
                let menuDiv = null;
                
                for (let div of allDivs) {
                    if (div.scrollHeight > div.clientHeight) {
                        menuDiv = div;
                        break;
                    }
                }
                
                if (!menuDiv) return;
                
                scrollDivRef.current = menuDiv;
                
                const handleScroll = (event) => {
                    scrollState.position = event.target.scrollTop;
                    const scrollHeight = parseInt(event.target.scrollHeight);
                    const isScrollView = event.target.scrollTop + event.target.clientHeight;
                    const distanceScroll = Number(scrollHeight) - Number(isScrollView);
                    
                    // Call legacy onScroll
                    if (onScroll) {
                        onScroll(name, distanceScroll);
                    }
                    
                    // Call new loadMore
                    if (loadMore && hasMore && !isLoadMore && distanceScroll <= loadMoreThreshold) {
                        scrollState.prevLength = dataOption?.length || 0;
                        loadMore();
                    }
                };
                
                menuDiv.addEventListener('scroll', handleScroll, { passive: true });
                
                return () => {
                    menuDiv.removeEventListener('scroll', handleScroll);
                };
            }, [loadMore, hasMore, isLoadMore, onScroll, loadMoreThreshold]);
            
            // FORCE restore scroll sau khi loadMore
            React.useEffect(() => {
                const currentLength = dataOption?.length || 0;
                
                // Nếu data tăng (loadMore xong) và có vị trí scroll
                if (currentLength > scrollState.prevLength && scrollState.position > 0) {
                    const targetPosition = scrollState.position;
                    
                    // Clear interval cũ
                    if (intervalRef.current) {
                        clearInterval(intervalRef.current);
                    }
                    
                    let attempts = 0;
                    const maxAttempts = 60; // 60 * 50ms = 3 giây
                    
                    // FORCE set scroll liên tục
                    intervalRef.current = setInterval(() => {
                        if (scrollDivRef.current) {
                            if (scrollDivRef.current.scrollTop < targetPosition - 5) {
                                scrollDivRef.current.scrollTop = targetPosition;
                            }
                        }
                        
                        attempts++;
                        if (attempts >= maxAttempts) {
                            clearInterval(intervalRef.current);
                            intervalRef.current = null;
                            scrollState.prevLength = currentLength;
                        }
                    }, 50);
                }
                
                return () => {
                    if (intervalRef.current) {
                        clearInterval(intervalRef.current);
                    }
                };
            }, [dataOption?.length]);
            
            return (
                <div ref={menuListRef}>
                    <components.MenuList {...props}>
                        {props.children}
                        {isLoadMore && (
                            <div style={{ display: 'flex', justifyContent: 'center', padding: '12px', gap: '8px' }}>
                                <CircularProgress size={16} />
                                <Typography variant="caption">Đang tải thêm...</Typography>
                            </div>
                        )}
                        {/* {!isLoadMore && showEndMessage && !hasMore && dataOption?.length > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'center', padding: '12px' }}>
                                <Typography variant="caption" color="textSecondary">{endOfListLabel}</Typography>
                            </div>
                        )} */}
                    </components.MenuList>
                </div>
            );
        };

    const Option = (props) => {
        const ref = React.useRef();

        // COMMENT OUT scrollIntoView để không bị can thiệp vào scroll position
        // React.useEffect(() => {
        //     props.isSelected &&
        //         ref.current.scrollIntoView({
        //             behavior: 'smooth',
        //             block: 'nearest',
        //             inline: 'start',
        //         });
        // }, [props.isSelected]);

        return <components.Option {...props} innerRef={ref} />;
    };

    const formatOptionLabel = ({ description, label, isDisabled, text }) => {
        const newLabel = typeof label === 'string' ? label?.split('==') : [];
        const displayLabel = newLabel?.length > 0 ? t(newLabel[0]) : t(label);
        const displayDesc = description ? t(description) : '';

        const ellipsisStyle = {
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: 'block',
            maxWidth: '100%',
        };

        return (
            <div style={{ zIndex: 100000, overflow: 'hidden' }}>
                {isDisabled ? (
                    <div style={ellipsisStyle} title={t(text)}>{t(text)}</div>
                ) : (
                    <div style={ellipsisStyle} title={displayLabel}>{displayLabel}</div>
                )}
                {description && !hideDescription ? (
                    <div 
                        style={{ ...ellipsisStyle, color: '#a29d9d' }} 
                        title={displayDesc}
                    >
                        {displayDesc}
                    </div>
                ) : <></>}
            </div>
        );
    };

    const customStyles = {
        indicatorSeparator: () => ({
            display: 'none',
        }),
        control: (provided, state) => ({
            ...provided,
            cursor: 'pointer',
            minHeight: 'auto',
            borderRadius: 8,
            border: `1px solid ${isError ? colors.redC1 : state.isFocused ? '#B3CFE7' : '#E3E3E3'}`,
            boxShadow: 'none',
            outline: 'none',
            '&:focus': { outline: 'none', boxShadow: 'none' },
            '&:focus-visible': { outline: 'none', boxShadow: 'none' },
            // keep border color unchanged on hover
            '&:hover': {
                border: `1px solid ${isError ? colors.redC1 : state.isFocused ? '#B3CFE7' : '#E3E3E3'}`,
                boxShadow: 'none',
            },
            // keep focus blue only when focused
            '&:focus-within': { border: '1px solid #B3CFE7' },
        }),
        multiValue: (base) => ({
            ...base,
            backgroundColor: '#CCDFEF',
            borderRadius: 8,
        }),
        multiValueLabel: (base) => ({
            ...base,
            color: '#1C2D44',
            fontWeight: 400,
            paddingRight: 6,
            fontSize: 14,
            paddingTop: 1,
            paddingBottom: 1,
        }),
        placeholder: (base) => ({
            ...base,
            color: '#7C8694 !important',
            opacity: 1
        }),
        valueContainer: (provided) => ({
            ...provided,
            // padding: '6px 8px',
            paddingLeft: 16,
            paddingTop: 8,
            paddingBottom: 8,
            minHeight: 40,
        }),
        input: () => ({
            display: 'inline',
        }),
        menu: (provided, state) => ({
            ...provided,
            border: '1px solid #D8D8D8',
            borderRadius: 16,
            marginTop: 8,
            zIndex: 9999,
            boxShadow: 'unset',
        }),
        option: (base, state) => ({
            ...base,
            backgroundColor: state.isSelected ? 'rgba(25, 118, 210, 0.08)' : '',
            cursor: 'pointer',
            '&:hover': {
                backgroundColor: 'rgba(0, 0, 0, 0.04)',
            },
            color: colors.systemBlack,
            fontWeight: 400,
            paddingTop: 10,
            fontSize: 14,
            paddingBottom: 10,
            paddingLeft: 12,
            paddingRight: 12,
            display: 'block', 
            width: '100%',
            // ----------------------------------------------------
        }),
        menuPortal: (base) => ({ ...base, zIndex: 9999 }),
        menuList: (base) => ({
            ...base,
            // kill the white space on first and last option
            padding: 0,
            overflowY: 'auto',
        }),
        singleValue: (base, state) => {
            const externalSingle = styles?.singleValue ? styles.singleValue(base, state) : {};
            return {
                ...base,
                fontSize: 14,
                fontWeight: 400,
                color: '#333333',
                maxWidth: 'calc(100% - 10px)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                position: 'absolute',
                top: '50%',
                transform: 'translateY(-50%)',
                ...externalSingle,
            };
        },
    };

    return (
        <>
            <FormControl className={classes.formControlStyle} id={id}>
                {!isNoLabel ? (
                    require ? (
                        <Box
                            display='flex'
                            className={clsx({
                                [classes.BoxCheckboxDepartment]: checkBoxDepartment,
                            })}
                            style={{ marginBottom: labelMarginBottom }}
                        >
                            <Typography className={clsx(classes.title, titleClassName)}>
                                {label}
                            </Typography>
                            <Typography className={classes.required}> &nbsp;*</Typography>
                            {checkBoxDepartment && checkBoxDepartment()}
                        </Box>
                    ) : (
                        <Typography
                            className={classes.title}
                            style={{ marginBottom: labelMarginBottom }}
                        >
                            {label}
                        </Typography>
                    )
                ) : null}

                <Select
                    styles={{ ...customStyles, ...styles }}
                    isDisabled={isDisable}
                    value={externalValue !== undefined ? externalValue : controllerValue} // SUAP-1568
                    isMulti={isMulti}
                    formatOptionLabel={formatOptionLabel}
                    onFocus={(val) => (handleFocus ? handleFocus(val) : val)}
                    onChange={(val) => {
                        inputProps.onChange(val);
                        setValue && setValue(val);
                        handleChange && handleChange(val, name);
                        // clear controlled search input after selecting a value
                        setSearchInput('');
                        setIsLocalSearching(false);
                    }}
                    options={isLocalSearching ? [] : dataOption}
                    filterOption={effectiveFilterOption}
                    inputValue={searchInput}
                    onInputChange={(inputValue, { action }) => {
                        if (action === 'input-change') {
                            const str = typeof inputValue === 'string' ? inputValue : '';
                            const limited = str.slice(0, Number(inputMaxLength) || 0);
                            setSearchInput(limited);
                            
                            // Set local searching state ngay lập tức khi user gõ
                            if (limited.length > 0 && onChangeSearch) {
                                setIsLocalSearching(true);
                            }
                            
                            if (onChangeSearch) {
                                onChangeSearch({ fieldName: name, inputValue: limited });
                            }
                        } else if (action === 'set-value' || action === 'input-blur' || action === 'menu-close') {
                            setSearchInput('');
                            setIsLocalSearching(false);
                        }
                    }}
                    onKeyDown={(e) => {
                        // Nếu nhấn SPACE và input đang trống -> chặn lại
                        if (e.key === ' ' && searchInput.trim() === '') {
                            e.preventDefault();
                        }
                    }}
                    noOptionsMessage={() =>
                        isSearching
                            ? 'Đang tìm kiếm'
                            : isLoading
                                ? 'Đang tải dữ liệu'
                                : 'Không tìm thấy kết quả'
                    }
                    isClearable={isClearable}
                    isSearchable={true}
                    placeholder={
                        <>
                            {require && isNoLabel ? (
                                <Box display='flex'>
                                    <Typography className={classes.titleVertical}>
                                        {placeholder}
                                    </Typography>
                                    <Typography className={classes.required}>&nbsp;*</Typography>
                                </Box>
                            ) : (
                                <Typography className={classes.titleVertical}>
                                    {placeholder}
                                </Typography>
                            )}
                        </>
                    }
                       menuPosition={menuPosition ? menuPosition : false}
                       components={{
                           MenuList: CustomMenuList,
                           Option,
                           Control: ControlWithTitle,
                           SingleValue: SingleValueWithTitle,
                           MultiValueLabel: MultiValueLabelWithTitle,
                       }}
                       hideSelectedOptions={false}
                       captureMenuScroll={false}
                       menuShouldScrollIntoView={false}
                    error={isError}
                    theme={(theme) => ({
                        ...theme,
                        colors: {
                            ...theme.colors,
                            primary: '#B3CFE7',
                            primary25: 'rgba(0,0,0,0.04)',
                            primary50: 'rgba(0,0,0,0.08)'
                        },
                    })}
                    onBlur={onBlur}
                />
                
                {isError && (
                    <FormHelperText className={classes.textErrorForm}>
                        {typeof error === 'string'
                            ? error
                            : error?.message
                                ? t(error.message)
                                : ''}
                    </FormHelperText>
                )}

            </FormControl>
        </>
    );
}
export default SelectFieldSearch;