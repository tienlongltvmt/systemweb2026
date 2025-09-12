import CustomizedTable from '@commons/CustomizedTable';
import React, { useMemo } from 'react';
import { getColumns } from './colums';

const TableKPI = props => {
    const {selected, setSelected, dataSource, isHasCheckbox, setOrder, order, setOrderBy, orderBy, isLoading, openEditDialog} = props;
    const columns = useMemo(() => getColumns(openEditDialog), [openEditDialog]);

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
    );
};

export default TableKPI;