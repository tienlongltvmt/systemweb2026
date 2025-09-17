import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Box, Autocomplete, TextField, Typography, FormHelperText } from '@mui/material';
import _ from 'lodash';

function DropdownSearch({
    label,
    required = false,
    fetchData,
    value,
    options,
    onChange,
    getOptionLabel = (option) => option.label || '',
    placeholder = 'Chọn...',
    isError = false,
    errorMessage = '',
}) {
    const [searchText, setSearchText] = useState('');
    const isFirstRender = useRef(true);

    useEffect(() => {
        if (isFirstRender.current) {
            isFirstRender.current = false;
            return; // Bỏ qua lần đầu
        }

        fetchData(searchText);
    }, [searchText]);

    const debouncedSearch = useMemo(() => _.debounce(setSearchText, 200), []);

    return (
        <Box>
            <Typography variant='subtitle2' mb={0.5}>
                {label}
                {required && <span style={{ color: 'red', marginLeft: 4 }}>*</span>}
            </Typography>

            <Autocomplete
                value={value}
                onChange={(event, newValue) => {
                    onChange(newValue);
                }}
                onInputChange={(event, newValue) => {
                    debouncedSearch(newValue);
                }}
                options={options}
                getOptionLabel={getOptionLabel}
                isOptionEqualToValue={(option, value) => option?.id === value?.id}
                renderInput={(params) => (
                    <TextField
                        {...params}
                        placeholder={placeholder}
                        variant='outlined'
                        size='small'
                        error={isError}
                        InputProps={{
                            ...params.InputProps,
                        }}
                    />
                )}
            />

            {isError && (
                <FormHelperText
                    style={{
                        marginTop: 4,
                        color: 'red',
                        fontSize: '0.75rem',
                    }}
                    error
                >
                    {errorMessage}
                </FormHelperText>
            )}
        </Box>
    );
}

export default DropdownSearch;
