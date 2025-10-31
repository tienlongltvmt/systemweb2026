import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FixedSizeList as VirtualList } from 'react-window';
import {
    Box,
    Checkbox,
    CircularProgress,
    IconButton,
    FormHelperText,
    TextField,
    Typography,
    InputAdornment,
} from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import TypographySystem from '@newCommon/Typography';
import Button from '@newCommon/Button';
import { useTranslation } from 'react-i18next';
import './styles.scss';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
/*
  CheckListField
  - Multi-select dropdown with checkboxes and an Apply/Cancel footer.
  - Selections are buffered until Apply is pressed; Cancel closes without applying.

  Props
  - options: Array<{ id: number|string, label: string, description?: string }>
  - value: Array<same as options>
  - onApply: (nextValue: Array) => void
  - placeholder?: string
  - disabled?: boolean
  - hasSelectAll?: boolean (default true)
  - isLoading?: boolean
*/

const CheckListField = ({
    options = [],
    value = [],
    onApply,
    placeholder,
    disabled,
    hasSelectAll = true,
    isLoading,
    label,
    labelProps,
    error,
    required,
    maxLengthSearch = 255,
}) => {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [tempValue, setTempValue] = useState(value);
    const rootRef = useRef(null);
    const listContainerRef = useRef(null);
    const [visibleCount, setVisibleCount] = useState(20);
    const loadingMoreRef = useRef(false);

    const normalizedOptions = useMemo(() => {
        const base = options || [];
        if (!hasSelectAll) return base;
        if (base.length === 0) return base;
        const hasAll = base.some((o) => o.value === 'all' || o.id === 0);
        return hasAll ? base : [{ id: 0, value: 'all', label: 'Tất cả' }, ...base];
    }, [options, hasSelectAll]);

    const selectedIdSet = useMemo(() => new Set(tempValue.map((i) => i.id)), [tempValue]);

    const isAllChecked = useMemo(() => {
        const realOptions = normalizedOptions.filter((o) => o.value !== 'all' && o.id !== 'all');
        if (realOptions.length === 0) return false;
        return realOptions.every((o) => selectedIdSet.has(o.id));
    }, [normalizedOptions, selectedIdSet]);

    const handleOpen = useCallback(() => {
        if (disabled) return;
        setTempValue(value);
        setOpen(true);
    }, [value, disabled]);

    const handleClose = useCallback(() => {
        setOpen(false);
        setSearch('');
    }, []);

    const handleToggleItem = useCallback(
        (option) => {
            // Select All behaviour
            if (option.id === 'all' || option.value === 'all') {
                const realOptions = normalizedOptions.filter(
                    (o) => o.id !== 'all' && o.value !== 'all'
                );
                setTempValue(isAllChecked ? [] : realOptions);
                return;
            }
            setTempValue((prev) => {
                const exists = prev.find((i) => i.id === option.id);
                return exists ? prev.filter((i) => i.id !== option.id) : [...prev, option];
            });
        },
        [normalizedOptions, isAllChecked]
    );

    const handleApply = useCallback(() => {
        if (onApply) onApply(tempValue);
        handleClose();
    }, [onApply, tempValue, handleClose]);

    const handleCancel = useCallback(() => {
        // discard changes
        handleClose();
    }, [handleClose]);

    const handleClear = useCallback(
        (e) => {
            if (e && e.stopPropagation) e.stopPropagation();
            setTempValue([]);
            if (onApply) onApply([]);
            handleClose();
        },
        [onApply, handleClose]
    );

    // outside click to close (keeps dropdown as child of root)
    useEffect(() => {
        if (!open) return;
        const onDocClick = (e) => {
            if (rootRef.current && !rootRef.current.contains(e.target)) {
                handleCancel();
            }
        };
        document.addEventListener('mousedown', onDocClick);
        return () => document.removeEventListener('mousedown', onDocClick);
    }, [open, handleCancel]);

    const committedLabel = useMemo(() => {
        if (!value || value.length === 0) return '';
        const rest = value.length > 1 ? ` (+${value.length - 1})` : '';
        return `${t(value[0]?.label)}${rest}`;
    }, [value, t]);

    const filteredOptions = useMemo(() => {
        if (!search) return normalizedOptions;
        const normalize = (s) => String(s || '')
            .toLowerCase()
            .normalize('NFD')
            .replace(/\p{Diacritic}/gu, '');
        const q = normalize(search);
        return normalizedOptions.filter((o) => {
            const raw = normalize(o.label);
            const translated = normalize(t(o.label));
            const desc = normalize(o.description);
            return raw.includes(q) || translated.includes(q) || desc.includes(q);
        });
    }, [normalizedOptions, search, t]);

    // Slice the options shown to reduce initial render cost
    const visibleOptions = useMemo(() => {
        return filteredOptions.slice(0, Math.min(visibleCount, filteredOptions.length));
    }, [filteredOptions, visibleCount]);

    // Reset pagination on options/search reopen changes
    useEffect(() => {
        setVisibleCount(20);
    }, [options, search, open]);

    const effectivePlaceholder = useMemo(() => {
        return hasSelectAll ? t('tat_ca') : (placeholder || '');
    }, [hasSelectAll, placeholder, t]);

    const canVirtualize = Boolean(VirtualList);

    return (
        <Box
            ref={rootRef}
            position='relative'
            className={`checklist-field ${error ? 'checklist-field--error' : ''} ${disabled ? 'checklist-field--disabled' : ''}`}
        >
            {label ? (
                <TypographySystem variant='contentMedium' tag='p' style={{ display: 'flex', alignItems: 'center', gap: 4, ...labelProps }}>
                    <span>{label}</span>
                    {required ? (
                        <span style={{ color: '#EE0000' }}>*</span>
                    ) : null}
                </TypographySystem>
            ) : null}
            <Box position='relative'>
                <TextField
                    variant='outlined'
                    fullWidth
                    onClick={handleOpen}
                    value={committedLabel}
                    placeholder={value && value.length > 0 ? '' : effectivePlaceholder}
                    onChange={() => {}}
                    disabled={disabled}
                    error={Boolean(error)}
                    required={Boolean(required)}
                    inputProps={{ readOnly: true }}
                    InputProps={{
                        endAdornment: (
                            <InputAdornment position='end'>
                                <Box display='flex' alignItems='center'>
                                    {value && value.length > 0 ? (
                                        <IconButton size='small' onClick={handleClear} aria-label='clear selection' disabled={disabled}>
                                            <CloseIcon fontSize='small' />
                                        </IconButton>
                                    ) : null}
                                    <ExpandMoreIcon style={{ color: '#C4C4C4' }} />
                                </Box>
                            </InputAdornment>
                        ),
                    }}
                />
                
            </Box>

            {error && error.message ? (
                <FormHelperText error style={{
                    fontSize: 12,
                    color: '#EE0000',
                    marginTop: 4
                }}
                >
                    {error.message}
                </FormHelperText>
            ) : null}

            {open ? (
                <Box
                    position='absolute'
                    top='100%'
                    left={0}
                    right={0}
                    bgcolor='#fff'
                    border='1px solid #e3e3e3'
                    borderRadius={16}
                    zIndex={999}
                    mt={1}
                >
                    <Box p={1}>
                        <TextField
                            variant='outlined'
                            size='small'
                            fullWidth
                            placeholder='Tìm kiếm'
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            inputProps={{ maxLength: maxLengthSearch }}
                        />
                    </Box>
                    {isLoading ? (
                        <Box display='flex' alignItems='center' justifyContent='center' p={2}>
                            <CircularProgress size={24} />
                        </Box>
                    ) : null}
                    <Box px={1}>
                        {!isLoading && filteredOptions.length === 0 ? (
                            <Box display='flex' alignItems='center' justifyContent='center' py={3}>
                                <Typography variant='body2' style={{ color: '#9aa0a6' }}>
                                    {t('khong_tim_thay_ket_qua') || 'Không tìm thấy kết quả'}
                                </Typography>
                            </Box>
                        ) : canVirtualize ? (
                            <VirtualList
                                height={280}
                                itemCount={visibleOptions.length}
                                itemSize={44}
                                width={'100%'}
                                overscanCount={8}
                                onItemsRendered={({ visibleStopIndex }) => {
                                    if (
                                        visibleStopIndex >= visibleOptions.length - 4 &&
                                        visibleOptions.length < filteredOptions.length &&
                                        !loadingMoreRef.current
                                    ) {
                                        loadingMoreRef.current = true;
                                        setVisibleCount((c) => Math.min(c + 20, filteredOptions.length));
                                        setTimeout(() => (loadingMoreRef.current = false), 0);
                                    }
                                }}
                            >
                                {({ index, style }) => {
                                    const option = visibleOptions[index];
                                    if (!option) return null;
                                    const isAll = option.id === 'all' || option.value === 'all';
                                    const checked = isAll ? isAllChecked : selectedIdSet.has(option.id);
                                    return (
                                        <Box style={style} key={option.id}>
                                            <Box
                                                display='flex'
                                                alignItems='center'
                                                py={0.75}
                                                onClick={() => handleToggleItem(option)}
                                                className='checklist-option'
                                            >
                                                <Checkbox
                                                    color='primary'
                                                    checked={checked}
                                                    style={{ marginRight: 8 }}
                                                    icon={<span className='checklist-checkbox' />}
                                                    checkedIcon={
                                                        <span className='checklist-checkbox checklist-checkbox--checked'>
                                                            <svg width='14' height='14' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
                                                                <path d='M20 6L9 17L4 12' stroke='white' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round'/>
                                                            </svg>
                                                        </span>
                                                    }
                                                    disabled={disabled}
                                                />
                                                <Box display='flex' flexDirection='column'>
                                                    <Typography>
                                                        {t(option?.label)}
                                                    </Typography>
                                                    {!isAll && option.description ? (
                                                        <Typography variant='caption' style={{ color: '#9aa0a6' }}>
                                                            {t(option?.description)}
                                                        </Typography>
                                                    ) : null}
                                                </Box>
                                            </Box>
                                        </Box>
                                    );
                                }}
                            </VirtualList>
                        ) : (
                            <Box maxHeight={280} overflow='auto' ref={listContainerRef}
                                onScroll={(e) => {
                                    const el = e.currentTarget;
                                    if (
                                        el.scrollTop + el.clientHeight >= el.scrollHeight - 20 &&
                                        visibleOptions.length < filteredOptions.length &&
                                        !loadingMoreRef.current
                                    ) {
                                        loadingMoreRef.current = true;
                                        setVisibleCount((c) => Math.min(c + 20, filteredOptions.length));
                                        setTimeout(() => (loadingMoreRef.current = false), 0);
                                    }
                                }}
                            >
                            {visibleOptions.map((option) => {
                                const isAll = option.id === 'all' || option.value === 'all';
                                const checked = isAll ? isAllChecked : selectedIdSet.has(option.id);
                                return (
                                    <Box
                                        key={option.id}
                                        display='flex'
                                        alignItems='center'
                                        py={0.75}
                                        onClick={() => handleToggleItem(option)}
                                        className='checklist-option'
                                    >
                                        <Checkbox
                                            color='primary'
                                            checked={checked}
                                            style={{ marginRight: 8 }}
                                            icon={<span className='checklist-checkbox' />}
                                            checkedIcon={
                                                <span className='checklist-checkbox checklist-checkbox--checked'>
                                                    <svg width='14' height='14' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
                                                        <path d='M20 6L9 17L4 12' stroke='white' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round'/>
                                                    </svg>
                                                </span>
                                            }
                                            disabled={disabled}
                                        />
                                        <Box display='flex' flexDirection='column'>
                                            <Typography>
                                                {t(option?.label)}
                                            </Typography>
                                            {!isAll && option.description ? (
                                                <Typography variant='caption' style={{ color: '#9aa0a6' }}>
                                                    {t(option?.description)}
                                                </Typography>
                                            ) : null}
                                        </Box>
                                    </Box>
                                );
                            })}
                            </Box>
                        )}
                    </Box>
                    <Box
                        display='flex'
                        justifyContent='flex-start'
                        borderTop='1px solid #e3e3e3'
                        p={1.25}
                    >
                        <Button 
                            onClick={handleApply}
                            size='small'
                            style={{
                                borderRadius: '8px'
                            }}
                            disabled={disabled || (required && tempValue.length === 0)}
                        >
                            Áp dụng
                        </Button>
                    </Box>
                </Box>
            ) : null}
        </Box>
    );
};

export default CheckListField;
