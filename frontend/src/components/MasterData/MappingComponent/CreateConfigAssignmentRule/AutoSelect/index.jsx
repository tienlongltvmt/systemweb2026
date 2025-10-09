import { Box, FormHelperText, Tooltip, Typography, CircularProgress } from '@material-ui/core';
import Checkbox from '@material-ui/core/Checkbox';
import TextField from '@material-ui/core/TextField';
import iconChecked from '@assets/icon/iconChecked.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import React, { memo, useMemo, useState } from 'react';
import Autocomplete from '@material-ui/lab/Autocomplete';
import useStyles from './styles';
import { formatDataValueToId } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const AutoSelect = ({
    dataOption,
    listSelected,
    setListSelected,
    multiple = true,
    hasCheckBox = true,
    placeholder,
    handleChangeSearch,
    error,
    ListboxProps,
    isDisable,
    idError,
    isLoading,
    allData = [],
}) => {
    const classes = useStyles();
    const { t } = useTranslation();
    const [isFocus, setIsFocus] = useState(false);
    const isError = Boolean(error);

    const dataSelected = formatDataValueToId(listSelected);

    const allOptions = useMemo(() => {
        return allData?.length > 0 ? formatDataValueToId(allData) : formatDataValueToId(dataOption);
    }, [allData, dataOption]);

    const isCheckedAll = useMemo(() => {
        return allOptions?.length > 0 ? allOptions?.every((e) => dataSelected?.includes(e)) : false;
    }, [allOptions, dataSelected]);

    const allDataOptions = useMemo(() => {
        const allValue = [
            {
                id: 0,
                label: 'All',
                value: 'all',
            },
        ];
        return _.uniqBy([...allValue, ...dataOption], 'id');
    }, [dataOption]);

    const handleChangeCustom = (e, items, item) => {
        if (dataOption.length <= 0) return;
        const isAll = item?.value === 'all';
        const optionsWithoutAll = dataOption; // original options list (no injected "tat_ca")
        let nextSelected = [];

        if (isAll) {
            // Toggle select all
            const currentlyAllSelected = (listSelected || []).length === optionsWithoutAll.length;
            nextSelected = currentlyAllSelected ? [] : optionsWithoutAll;
        } else {
            // Remove artificial 'all' if present and evaluate
            const cleaned = (items || []).filter((it) => it.value !== 'all');
            if (cleaned.length === optionsWithoutAll.length) {
                nextSelected = optionsWithoutAll;
            } else {
                nextSelected = cleaned;
            }
        }

        // Normalize labels
        const normalized = nextSelected.map((it) => ({
            ...it,
            label: it?.label?.split('&&&')[0],
        }));
        setListSelected(normalized, item, dataOption);
    };

    return (
        <>
            <Autocomplete
                className={classes.selectField}
                multiple={multiple}
                limitTags={1}
                options={allDataOptions} //sort alphabet
                disableCloseOnSelect
                onChange={(e, opt, _, data) => {
                    handleChangeCustom(e, opt, data?.option);
                }}
                value={listSelected}
                getOptionLabel={(option) => option.label}
                onFocus={() => setIsFocus(true)}
                onBlur={() => {
                    setIsFocus(false);
                    handleChangeSearch('');
                }}
                disabled={isDisable}
                openOnFocus={true}
                getOptionSelected={(option, value) => option.id === value.id}
                onInputChange={(val) => handleChangeSearch(val?.target?.value)}
                renderOption={(option, state) => {
                    const isChecked =
                        dataSelected?.length > 0 ? dataSelected?.includes(option.value) : false;
                    const label = option?.label?.split('&&&')[0];
                    return (
                        <>
                            {isLoading ? (
                                <Box
                                    style={{
                                        width: '100px',
                                        display: 'flex',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                    }}
                                    bgcolor='#FFFFFF'
                                    borderRadius='10px'
                                >
                                    <CircularProgress />
                                </Box>
                            ) : (
                                <React.Fragment>
                                    <Box display={'flex'} alignItems='center'>
                                        {hasCheckBox ? (
                                            <Checkbox
                                                disabled={dataOption.length <= 0}
                                                style={{ marginRight: 8 }}
                                                checked={
                                                    isCheckedAll
                                                        ? isCheckedAll
                                                        : state?.selected || isChecked
                                                }
                                                icon={<img src={borderCheckBox} alt='' />}
                                                checkedIcon={<img src={iconChecked} alt='' />}
                                            />
                                        ) : null}
                                        <Box
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                justifyContent: 'center',
                                            }}
                                        >
                                            <Box>{t(label) ?? ''}</Box>
                                            {option?.description && (
                                                <Box color={'#a29d9d'}>
                                                    {t(option?.description)}
                                                </Box>
                                            )}
                                        </Box>
                                    </Box>
                                </React.Fragment>
                            )}
                        </>
                    );
                }}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        variant='outlined'
                        placeholder={(isCheckedAll || (listSelected && listSelected.length > 0)) ? '' : placeholder}
                        error={error}
                    />
                )}
                renderTags={(tagValue, getTagProps) => {
                    return (
                        <>
                            {
                                <Tooltip
                                    title={
                                        <div>{(listSelected && listSelected.length > 0) ? listSelected.map((i) => t(i.label)).join(', ') : ''}</div>
                                    }
                                    placement='top'
                                    className=''
                                >
                                    <Box
                                        // width='75%'
                                        display='flex'
                                        title={(listSelected && listSelected.length > 0) ? listSelected.map((i) => t(i?.label)).join(',') : ''}
                                    >
                                        <Typography
                                            style={{
                                                padding: '0px 8px',
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis',
                                            }}
                                        >
                                            {isCheckedAll ? 'All' : (listSelected && listSelected.length > 0 ? t(listSelected[0].label) : '')}
                                        </Typography>
                                        <Typography>
                                            &nbsp;
                                            {isCheckedAll
                                                ? `(+${allOptions.length})`
                                                : (listSelected && listSelected.length > 1
                                                    ? `(+${listSelected.length - 1})`
                                                    : '')}
                                        </Typography>
                                    </Box>
                                </Tooltip>
                            }
                        </>
                    );
                }}
                noOptionsText={t('khong_tim_thay_ket_qua')}
                ListboxProps={ListboxProps}
            />
            <FormHelperText className={classes.textErrorForm} id={idError}>
                {isError && t(t(error.message))}
            </FormHelperText>
        </>
    );
};

export default memo(AutoSelect);
