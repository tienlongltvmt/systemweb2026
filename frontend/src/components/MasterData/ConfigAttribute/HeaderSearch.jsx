import React, { memo , useEffect} from 'react';
import { Grid, Box } from '@material-ui/core';
import useStyles from './styles';
import * as _ from 'lodash';
import ButtonSearch from '@components/MasterData/ButtonSearch';
import InputSearchComponent from '@commons/InputSearchComponent';
import { useForm } from 'react-hook-form';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { listOptionAction } from '../CreateConfigAttribute/data';

const HeaderSearch = (props) => {
    const { handleChangeFilterWork , actionSearchAttribute , filterWork } = props;
    const classes = useStyles();
    //contants
    const { control } = useForm();

    useEffect(() => {
        const handleEnterKey = (event) => {
            console.log(event)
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


    const handleOnChange = (event) => {
        handleChangeFilterWork('keyword', event)
    }

    return (
        <Box className={classes.headerContainer}>
            <Grid container className={classes.headerSelect}>
                <Box>
                    <InputSearchComponent
                    title="Thuộc tính"
                    placeholder="Nhập mã hoặc tên" 
                    isShowIconSearch={false} 
                    handleOnChange={_.debounce(handleOnChange,100)}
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
                    <ButtonSearch onClick={actionSearchAttribute} title='Tìm kiếm' style={{width: 'auto'}} styleTitle={{color: '#fff'}}/>
                </Box>
            </Grid>
        </Box>
    );
};

export default memo(HeaderSearch);
