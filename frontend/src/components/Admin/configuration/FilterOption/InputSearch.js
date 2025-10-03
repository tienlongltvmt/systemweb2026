import InputSearchComponent from '@helpers/InputSearchComponent';
import { Box } from '@material-ui/core';
import React from 'react';
import { debounce } from 'redux-saga/effects';
import useStyles from './styles';

const InputSearch = ({ handleSearchFileds }) => {
    const classes = useStyles()
    return <Box  className={classes.BoxSearchInput}>
        <InputSearchComponent
            placeholder="Nhập mã hoặc tên chức năng nhiệm vụ"
            onChangeSearch={debounce(handleSearchFileds, 300)}
        />
    </Box>;
};

export default InputSearch;