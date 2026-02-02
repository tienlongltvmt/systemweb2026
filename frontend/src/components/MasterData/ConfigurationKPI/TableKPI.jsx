import CustomizedTable from '@commons/CustomizedTable';
import React, { useMemo } from 'react';
import { getColumns } from './colums';

const TableKPI = props => {
    const {selected, setSelected, dataSource, isHasCheckbox, setOrder, order, setOrderBy, orderBy, isLoading, openEditDialog, openViewDialog} = props;
    const columns = useMemo(() => getColumns(openEditDialog), [openEditDialog]);

    const handleClickRow = (id) => {
        const row = dataSource.find(item => {
            return String(item.id) === String(id);
        });
        
        if (row) {
            openViewDialog(row);
        }
    };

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
                isLoading={isLoading}
                handleClickRow={handleClickRow}>  
            </CustomizedTable>
    );
};

export default TableKPI;