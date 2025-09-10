import CustomizedTable from '@commons/CustomizedTable';
import React, { useMemo } from 'react';
import { convertDateStringToLocal } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import icons from '@assets/icon';
import useStyles from './styles';
import { useHistory, useLocation } from 'react-router';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';
import { getColumns } from './colums';

const TableKPI = props => {
    const {selected, setSelected, dataSource, isHasCheckbox, setOrder, order, setOrderBy, orderBy, isLoading} = props;
    const classes = useStyles();
    const history = useHistory();
    const location = useLocation();
    const columns = React.useMemo(() => getColumns(), []);

    return (
            <CustomizedTable 
                columns={columns}
                dataSource={dataSource}
                isHasCheckbox={isHasCheckbox}
                selected={selected}
                setSelected ={setSelected}
                setOrder={setOrder}
                order={order}
                orderBy={orderBy} 
                setOrderBy={setOrderBy}
                checkboxHeaderWidth="56px"
                checkboxHeaderAlign="center"
                isLoading={isLoading}>  
            </CustomizedTable>
    )
}

export default TableKPI;