import React, { memo , useEffect, useState} from 'react';
import { Grid, Box } from '@material-ui/core';
import useStyles from './styles';
import _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import { useForm } from 'react-hook-form';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { listOptionAction } from '../CreateConfigAttribute/data';
import Button from '@newCommon/Button';

const HeaderSearch = (props) => {
    const { handleChangeFilterWork , actionSearchAttribute , filterWork } = props;
    const classes = useStyles();
    const [keyword, setKeyword] = useState(filterWork?.value?.keyword || '');
    //contants
    const { control } = useForm();

    useEffect(() => {
        const handleEnterKey = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                const target = event.target;
                const isTextarea = target.tagName === 'TEXTAREA';
                const isMultilineInput = target.getAttribute('aria-multiline') === 'true';

                if (isTextarea || isMultilineInput) return;

                event.preventDefault();

                if (typeof actionSearchAttribute === 'function') {
                  actionSearchAttribute();
                }
            }
        };

        document.addEventListener('keydown', handleEnterKey);
        return () => document.removeEventListener('keydown', handleEnterKey);
    }, [filterWork]);


    const handleOnChange = (value) => {
        setKeyword(value);
        handleChangeFilterWork('keyword', value);
    }

    const handleSetKeyword = (value) => {
        setKeyword(value);
        handleChangeFilterWork('keyword', value);
    }

    return (
        <Box className={classes.headerContainer}>
            <Grid container className={classes.headerSelect}>
                <Box>
                    <InputSearchComponent
                    title="Thuộc tính"
                    placeholder="Nhập mã hoặc tên" 
                    showSearchIcon={false} 
                    value={keyword}
                    setValue={handleSetKeyword}
                    handleOnChange={_.debounce(handleOnChange, 100)}
                    labelMarginBottom={12}
                    />
                </Box>
                <SelectFieldSearch
                    name={'active'}
                    label="Trạng thái"
                    control={control}
                    placeholder="Chọn trạng thái"
                    dataOption={listOptionAction || []}
                    handleChange={(event) => {
                        handleChangeFilterWork('active', event);
                        actionSearchAttribute({
                            filter_conditions: { active: event },
                            value: { active: event }
                        });
                    }}
                    value={filterWork?.value['active']}
                    labelMarginBottom={12}
                />
                <Box className={classes.footer}>
                    <Button
                        size='small'
                        width={110}
                        height={40}
                        backgroundColor={'#669FCF'}
                        onClick={actionSearchAttribute}
                    >
                        <p className={classes.textSearchButton}>Tìm kiếm</p>
                    </Button>
                </Box>
            </Grid>
        </Box>
    );
};

export default memo(HeaderSearch);
