import icons from '@assets/icon';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList, convertDataListDescription } from '@constants/shared';
import {
    Box,
    Checkbox,
    CircularProgress,
    FormControl,
    FormHelperText,
    InputBase,
    Paper,
    Typography,
} from '@material-ui/core';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';
import clsx from 'clsx';
import * as _ from 'lodash';
import React, { useEffect, useRef, useState } from 'react';
import { useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import Paging from './Paging';
import useStyles from './styles';

// Example
{
    /* 
    <Box width={220}>
        <DroplistPaging
            hasCheckBox
            isMulti
            placeholder="Chọn chức năng nhiệm vụ"
            label="Chức năng nhiệm vụ"
            control={control}
            name="custom_id"
            error=''
            id="custom_id"
            apiUrl='/v2/common/res.users/get_users'
        />
    </Box>
*/
}

const DroplistPaging = (props) => {
    const {
        labelMarginBottom,
        name,
        control,
        error,
        require,
        isDisable,
        isNoLabel,
        label,
        placeholder,
        isMulti = false,
        hasCheckBox,
        apiUrl,
        selected,
        setSelected, // Lấy ra, set giá trị select, nếu mode multi thì sẽ là mảng, ngược lại sẽ là object
    } = props;
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    //
    const [valueText, setValueText] = useState('');
    const [valueTextSearch, setValueTextSearch] = useState('');
    const [focusInput, setFocusInput] = useState(false);
    const [dataOption, setDataOption] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const {
        field: { ref, ...inputProps },
        fieldState: { invalid, isTouched, isDirty },
        formState: { touchedFields, dirtyFields },
    } = useController({
        name,
        control,
        defaultValue: '',
        rules: { required: require },
    });
    const userInfo = getUserInfoAruze();
    const refTree = useRef(null);
    const refText = useRef(null);
    const isError = Boolean(error);
    const classes = useStyles();
    const { t } = useTranslation();

    // Lost focus click outside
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

    // Lost focus input thì reset text seach về rỗng và set lại value text trong input text
    useEffect(() => {
        if (!focusInput) {
            // Nếu có select thì set lại cho giá trị select không có thì set rỗng
            if (inputProps.value) setValueText(inputProps?.value);
            else setValueText('');
            // Reset text search
            setValueTextSearch('');
            // Nếu trang = 1 thì chỉ cần setPage là gọi lại api, ngược lại thì cần gọi lại api
            if (page !== 1) setPage(1);
            else {
                fetData('');
            }
        }
    }, [focusInput]);

    const scrollToSelect = () => {
        if (isMulti) {
            if (selected) {
                selected.forEach((val) => {
                    if (document.getElementById(val?.id)) {
                        document.getElementById(val?.id)?.scrollIntoView({ behavior: 'smooth' });
                        return;
                    }
                });
            }
        } else {
            if (selected)
                document.getElementById(selected?.id)?.scrollIntoView({ behavior: 'smooth' });
        }
    };

    useEffect(() => {
        if (focusInput) {
            scrollToSelect();
        }
    }, [focusInput, isLoading]);

    useEffect(() => {
        document.addEventListener('click', handleClickOutside, true);
        return () => {
            document.removeEventListener('click', handleClickOutside, true);
        };
    }, []);
    //
    // Load data
    const fetData = (inputValue) => {
        setIsLoading(true);
        // Nếu có nhiều loại thuộc tính thì custom ở đây
        const payload = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: inputValue,
                },
                limit: limit,
                page: page,
            },
        };
        axiosBodyToAPI('POST', `${API_END_POINT}${apiUrl}`, payload)
            .then((res) => {
                // Nếu có nhiều kiểu trả về thì custom ở đây: res.data.result.DATA || ...
                const data = res?.data?.result?.DATA;
                const lst = convertDataListDescription(data?.records);
                setDataOption(lst);
                setTotal(data?.total_records || data?.total_record || 0);
            })
            .catch((err) => {
                console.error(err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    useEffect(() => {
        fetData(valueTextSearch);
    }, [limit, page]);
    //
    // Select: chỉ cần set value text, không cần set value text search
    const handleToggle = (value) => () => {
        if (isMulti) {
            const currentIndex = selected.findIndex((val) => val?.id === value?.id);
            const newChecked = [...selected];

            if (currentIndex === -1) {
                newChecked.push(value);
            } else {
                newChecked.splice(currentIndex, 1);
            }
            setSelected(newChecked);
            if (newChecked.length > 0) {
                const textValues = `${newChecked[0]?.label || ''}`;
                setValueText(textValues);
                inputProps.onChange(textValues);
            } else {
                setValueText('');
                inputProps.onChange('');
            }
        } else {
            setSelected(value);
            setValueText(value?.label);
            inputProps.onChange(value?.label);
            setFocusInput(false);
        }
    };

    // Clear selected, value text, value seach
    const cleanSelected = () => {
        if (isMulti) setSelected([]);
        else setSelected(null);
        setValueText('');
        setValueTextSearch('');
        inputProps.onChange('');
    };
    //
    // Input action
    const handFocus = (e) => {
        setFocusInput(true);
        setValueText('');
        setValueTextSearch('');
    };

    // Debound seach function
    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (valueTextSearch) {
                fetData(valueTextSearch);
            }
        }, 1000);
        return () => clearTimeout(timeOutId);
    }, [valueTextSearch]);

    // Set value text search, text value
    const handChange = (e) => {
        setValueTextSearch(e.target.value);
        setValueText(e.target.value);
        setPage(1);
    };

    // const handBlur = (e) => {
    //     if (inputProps.value) setValueText(inputProps?.value);
    //     else setValueText('');
    // }
    //

    return (
        <FormControl
            className={clsx(classes.formControlStyle, { [classes.formControlDisable]: isDisable })}
        >
            {!isNoLabel ? (
                require ? (
                    <Box display="flex" style={{marginBottom: labelMarginBottom}}>
                        <Typography className={classes.title}>{label}</Typography>
                        <Typography className={classes.required}> &nbsp;*</Typography>
                    </Box>
                ) : (
                    <Typography className={classes.title} style={{marginBottom: labelMarginBottom}}>{label}</Typography>
                )
            ) : null}

            {/* <TextField
                className={
                    clsx(classes.contentInput,
                        { [classes.contentInputError]: isError }
                    )
                }
                placeholder={placeholder}
                value={valueText}
                InputProps={{
                    disableUnderline: true
                }}
                onFocus={handFocus}
                onChange={handChange}
                onBlur={handBlur}
                ref={refText}
            /> */}
            <Paper
                component="form"
                className={clsx(classes.contentInput, { [classes.contentInputError]: isError })}
            >
                <InputBase
                    style={{ width: '100%' }}
                    placeholder={placeholder}
                    value={valueText}
                    InputProps={{
                        disableUnderline: true,
                    }}
                    onFocus={handFocus}
                    onChange={handChange}
                    // onBlur={handBlur}
                    ref={refText}
                />
                {isMulti
                    ? selected?.length > 0
                    : selected && (
                          <img
                              style={{ cursor: 'pointer', marginLeft: 5 }}
                              src={icons?.closeIcon}
                              onClick={() => cleanSelected()}
                          />
                      )}
                {isMulti && selected.length > 0 && (
                    <Typography style={{ paddingTop: 7, marginLeft: 5, marginRight: 16 }}>
                        {`(+${selected.length})`}
                    </Typography>
                )}
            </Paper>
            {focusInput && dataOption && dataOption.length > 0 && (
                <Box ref={refTree}>
                    {isLoading ? (
                        <Box
                            className={classes.root}
                            sx={{
                                display: 'flex',
                                justifyContent: 'center',
                                width: '100%',
                                alignItems: 'center',
                            }}
                        >
                            <CircularProgress />
                        </Box>
                    ) : (
                        <Box className={classes.root}>
                            {dataOption.map((value) => {
                                const labelId = `checkbox-list-label-${value.id}`;
                                return (
                                    <Box
                                        id={value?.id}
                                        className={classes.item}
                                        p={hasCheckBox ? 0 : 1}
                                        display="flex"
                                        key={value.id}
                                        onClick={handleToggle(value)}
                                        bgcolor={
                                            isMulti
                                                ? selected.findIndex(
                                                      (val) => val?.id === value.id
                                                  ) !== -1
                                                    ? 'rgba(25, 118, 210, 0.08)'
                                                    : 'white'
                                                : selected?.id === value.id
                                                ? 'rgba(25, 118, 210, 0.08)'
                                                : 'white'
                                        }
                                    >
                                        {hasCheckBox && (
                                            <Checkbox
                                                style={{ marginLeft: 5 }}
                                                checked={
                                                    isMulti
                                                        ? selected.findIndex(
                                                              (val) => val?.id === value.id
                                                          ) !== -1
                                                        : selected?.id === value.id
                                                }
                                                icon={<img src={borderCheckBox} alt="" />}
                                                checkedIcon={<img src={iconChecked} alt="" />}
                                            />
                                        )}
                                        <Box>
                                            <Typography style={{ paddingTop: 8, marginLeft: 5 }}>
                                                {value.label}
                                            </Typography>
                                            {value?.description ? (
                                                <Box style={{ color: '#a29d9d', marginLeft: 5 }}>
                                                    {value?.description}
                                                </Box>
                                            ) : (
                                                <></>
                                            )}
                                        </Box>
                                    </Box>
                                );
                            })}
                        </Box>
                    )}
                    <Box className={classes.paging}>
                        <Paging
                            limit={limit}
                            setLimit={setLimit}
                            setPage={setPage}
                            page={page}
                            total={total}
                        />
                    </Box>
                </Box>
            )}
            {focusInput && (!dataOption || dataOption.length === 0) && (
                <Typography className={classes.nodata}>Không có dữ liệu</Typography>
            )}

            <FormHelperText className={classes.textErrorForm}>
                {isError && t(error.message)}
            </FormHelperText>
        </FormControl>
    );
};
export default React.memo(DroplistPaging);
