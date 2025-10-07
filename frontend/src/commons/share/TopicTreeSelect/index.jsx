import {
    Box,
    CircularProgress,
    FormControl,
    FormHelperText,
    TextField,
    Typography,
} from '@material-ui/core';
import { ChevronRight, ExpandMore } from '@material-ui/icons';
import { TreeItem, TreeView } from '@material-ui/lab';
import clsx from 'clsx';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useController } from 'react-hook-form';
import useStyles from './styles';
import CloseIcon from '@material-ui/icons/Close';
import { useTranslation } from 'react-i18next';

const TopicTreeSelect = (props) => {
    const {
        data,
        name,
        control,
        error,
        require,
        isDisable,
        isNoLabel,
        label,
        placeholder,
        handleChange,
        onChangeSearch,
        value,
        isLoading,
        isSearching,
        onScroll,
        isLoadMore,
        textFieldStyle,
        styleLabel,
    } = props;
    const [valueText, setValueText] = useState('');
    const [focusInput, setFocusInput] = useState(false);
    const [expanded, setExpanded] = useState([]);
    const [selected, setSelected] = useState([]);
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        name,
        control,
        defaultValue: value,
        rules: { required: require },
    });
    const { t } = useTranslation();
    const refTree = useRef(null);
    const refText = useRef(null);
    useEffect(() => {
        if (inputProps?.value?.label) {
            setValueText(inputProps.value.label);
        }
        if (inputProps.value === '') setValueText('');
    }, [inputProps.value]);

    useEffect(() => {
        if (value) {
            const label =
                value?.code && value?.name
                    ? `${value?.code} - ${value?.name?.trim()}`
                    : value?.name?.trim();

            setValueText(label);
        }
    }, [value]);
    const convertData = (data) => {
        const result = data.map((item) => {
            const label = `${item?.code} - ${item?.name?.trim()}`;
            const temp = {
                id: item?.id.toString(),
                label: label,
                value: item?.id.toString(),
                is_fund: item?.is_fund,
                data: item,
            };
            if (item.children && item.children.length > 0) {
                temp.children = convertData(item.children);
            }
            return temp;
        });
        return result;
    };

    const dataConvert = useMemo(() => {
        const convert = convertData(data);
        return convert;
    }, [data]);

    const isError = Boolean(error);
    const classes = useStyles();
    // useEffect(() => {
    //     if (data && data.length > 0) { }
    //     else setValueText('')
    // }, [data])

    // Select items
    const getSelects = (arr, text, idSeclects) => {
        for (let i = 0; i < arr.length; i++) {
            const ele = arr[i];
            if (ele && ele.label) {
                if (ele?.label?.toLowerCase().includes(text) || ele?.label?.includes(text))
                    idSeclects.push(ele.id.toString());
            }
            if (ele.children && ele.children.length > 0) {
                getSelects(ele.children, text, idSeclects);
            }
        }
    };

    const findItem = (value, arr) => {
        for (let i = 0; i < arr.length; i++) {
            const ele = arr[i];
            if (ele.value == value) return ele;
            else {
                if (ele.children && ele.children.length > 0) {
                    const temp = findItem(value, ele.children);
                    if (temp) return temp;
                }
            }
        }
        return null;
    };

    const handleSelect = (e, value) => {
        setSelected(value);
    };

    useEffect(() => {
        if (valueText) {
            const ids = [];
            getSelects(dataConvert, valueText, ids);
            setSelected(ids);
        } else if (inputProps?.value?.label) {
            const ids = [];
            getSelects(dataConvert, inputProps.value.label, ids);
            setSelected(ids);
        } else setSelected([]);
    }, [valueText, data]);
    ////

    /// Expand
    const getExpandeds = (arr, idExpandeds) => {
        for (let i = 0; i < arr.length; i++) {
            const ele = arr[i];
            idExpandeds.push(ele?.id.toString());
            if (ele.children && ele.children.length > 0) {
                getSelects(ele.children, idExpandeds);
            }
        }
    };

    const handleClickOutside = (event) => {
        if (
            refText.current !== null &&
            !refText.current.contains(event.target) &&
            (!refTree.current ||
                (refTree.current !== null && !refTree.current.contains(event.target)))
        ) {
            setFocusInput(false);
        }
    };

    useEffect(() => {
        document.addEventListener('click', handleClickOutside, true);
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
        };
    }, []);

    const handleToggle = (event, nodeIds) => {
        setExpanded(nodeIds);
    };
    //////

    const rederItems = (data, level = 0) => {
        const lv = level + 1;
        return data.map((item) => {
            const { value, label, children } = item;

            return (
                <TreeItem
                    classes={{ root: classes.treeItem }}
                    nodeId={value}
                    label={
                        <div
                            className={clsx('', { [classes.itemDisable]: item?.data?.disable })}
                            onClick={() => !item?.data?.disable && handleClickLabel(item)}
                        >
                            {label}
                        </div>
                    }
                >
                    {children && children.length > 0 && rederItems(children, lv)}
                </TreeItem>
            );
        });
    };

    const handFocus = (e) => {
        if (isDisable) return;
        setFocusInput(true);
        setValueText('');
        onChangeSearch({ fieldName: name, inputValue: '' });
    };

    const handChange = (e) => {
        setValueText(e.target.value);
        onChangeSearch({ fieldName: name, inputValue: e.target.value });
    };

    const handBlur = (e) => {
        if (inputProps.value) return setValueText(inputProps?.value?.label);
    };

    const handleClickLabel = (item) => {
        if (item) {
            const trimLabelItem = { ...item, label: item?.label?.trim() };
            setValueText(item?.label?.trim());
            handleChange(trimLabelItem);
            inputProps.onChange(trimLabelItem);
        }
        setFocusInput(false);
    };

    const onClear = () => {
        if (isDisable) return;
        setValueText('');
        setSelected([]);
        setExpanded([]);
        inputProps.onChange('');
        handleChange(null);
        setFocusInput(false);
    };
    return (
        <FormControl
            className={clsx(classes.formControlStyle, { [classes.formControlDisable]: isDisable })}
        >
            {!isNoLabel ? (
                require ? (
                    <Box display='flex'>
                        <Typography style={{ ...styleLabel }} className={classes.title}>{label}</Typography>
                        <Typography className={classes.required}> &nbsp;*</Typography>
                    </Box>
                ) : (
                    <Typography style={{ ...styleLabel }} className={classes.title}>{label}</Typography>
                )
            ) : null}

            <Box style={{ position: 'relative' }}>
                <TextField
                    className={clsx(classes.contentInput, { [classes.contentInputError]: isError })}
                    placeholder={placeholder}
                    value={valueText}
                    onFocus={handFocus}
                    onChange={handChange}
                    onBlur={handBlur}
                    ref={refText}
                    style={{ ...textFieldStyle }}
                    InputProps={{
                        disableUnderline: true,
                        endAdornment: (
                            <>
                                {valueText && selected && (
                                    <CloseIcon
                                        style={{
                                            width: 16,
                                            height: 16,
                                            cursor: 'pointer',
                                            color: 'hsl(0, 0%, 80%)',
                                            marginRight: 4,
                                            zIndex: 10,
                                        }}
                                        onClick={onClear}
                                    />
                                )}
                                <ExpandMore
                                    style={{
                                        width: 24,
                                        height: 24,
                                        cursor: isDisable ? 'default' : 'pointer',
                                        color: 'hsl(0, 0%, 80%)',
                                        transition: 'transform 0.2s',
                                        transform: focusInput ? 'rotate(180deg) translateX(-5px)' : 'translateX(-5px)',
                                    }}
                                    onClick={() => {
                                        if (isDisable) return;
                                        setFocusInput(!focusInput);
                                    }}
                                />
                            </>
                        ),
                    }}
                    inputProps={{
                        title: valueText,
                    }}
                />
                {valueText && selected && (
                    <CloseIcon
                        style={{
                            width: '16px',
                            height: '16px',
                            position: 'absolute',
                            right: 5,
                            top: 24,
                            cursor: 'pointer',
                            color: 'hsl(0, 0%, 80%)',
                            zIndex: 10,
                        }}
                        onClick={onClear}
                    />
                )}
            </Box>

            {focusInput && (
                <TreeView
                    expanded={expanded}
                    onNodeToggle={handleToggle}
                    className={classes.root}
                    style={{
                        top: isNoLabel ? 52 : 75,
                    }}
                    aria-label='file system navigator'
                    defaultCollapseIcon={<ExpandMore />}
                    defaultExpandIcon={<ChevronRight />}
                    sx={{ height: 240, maxWidth: 500, overflowY: 'auto' }}
                    onNodeSelect={handleSelect}
                    selected={selected}
                    ref={refTree}
                >
                    <Box style={{ maxHeight: 240, overflow: 'auto', padding: 10 }} onScroll={onScroll}>
                        {data &&
                            data.length > 0 &&
                            !isLoading &&
                            !isSearching &&
                            rederItems(dataConvert)}
                        {data && data.length <= 0 && !isLoading && !isSearching && (
                            <Typography className={classes.nodata}>Không có dữ liệu</Typography>
                        )}
                        {isLoading && !isSearching && (
                            <Box
                                sx={{
                                    display: 'flex',
                                    width: '100%',
                                    height: '100px',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                            >
                                <CircularProgress />
                            </Box>
                        )}
                        {isSearching && (
                            <Box
                                sx={{
                                    display: 'flex',
                                    width: '100%',
                                    height: '40px',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                            >
                                <Typography className={classes.textSearch}>
                                    Đang tìm kiếm dữ liệu ...
                                </Typography>
                            </Box>
                        )}
                        {isLoadMore && (
                            <Box
                                sx={{
                                    display: 'flex',
                                    width: '100%',
                                    height: '48px',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                }}
                            >
                                <CircularProgress style={{ width: 24, height: 24 }} />
                            </Box>
                        )}
                    </Box>
                </TreeView>
            )}
            <FormHelperText className={classes.textErrorForm}>
                {isError && t(error.message)}
            </FormHelperText>
        </FormControl>
    );
};
export default React.memo(TopicTreeSelect);
