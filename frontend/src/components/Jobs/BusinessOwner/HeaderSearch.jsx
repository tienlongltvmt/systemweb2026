import SelectFieldSearch from '@commons/SelectFieldSearch';
import TextFieldDefault from '@commons/TextFieldDefault';
import { Box, Grid } from '@material-ui/core';
import { debounce } from 'lodash';
import React, { memo } from 'react';
import useStyles from './styles';
import { dataOptionsBo } from './ModifyBusinessOwner';
import SelectUnitOwner from './SelectUnitOwner/SelectUnitOwner';
import SelectOwner from './SelectOwner/SelectOwner';
import SelectProjects from './SelectProjects/SelectProjects';
const HeaderSearch = (props) => {
    const classes = useStyles();
    return (
        <Box className={classes.headerContainer}>
            <Box container className={classes.headerSelect}>
                <SelectProjects
                    label='Hệ thống/ Dự án'
                    placeholder='Chọn hệ thống/ dự án'
                    name='code'
                    {...props}
                />
                <SelectUnitOwner
                    label='Đơn vị chủ sở hữu'
                    placeholder='Chọn đơn vị chủ sở hữu'
                    name='unitCode'
                    {...props}
                />
                <SelectOwner
                    label='CBNV phụ trách'
                    placeholder='Chọn cbnv phụ trách'
                    name='ownerCode'
                    {...props}
                />
                <SelectFieldSearch
                    label='Trạng thái'
                    placeholder='Chọn trạng thái'
                    name='status'
                    dataOption={dataOptionsBo}
                    {...props}
                />
            </Box>
        </Box>
    );
};

export default memo(HeaderSearch);
