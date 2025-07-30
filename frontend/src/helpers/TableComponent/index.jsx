import React,{useEffect,useMemo,useState,useRef} from 'react';
import {TableBody,TableCell,TableHead,TableRow,Table,Box,Grid,Divider} from '@material-ui/core';
import MaUTable from '@material-ui/core/Table';
import ArrowDropDownIcon from '@material-ui/icons/ArrowDropDown';
import ArrowDropUpIcon from '@material-ui/icons/ArrowDropUp';
import { useTable, useBlockLayout, useResizeColumns,
    useFlexLayout,useSortBy,useFilters, useGlobalFilter,useExpanded,
    useAsyncDebounce,useColumnOrder } from 'react-table';
import { colors } from '@constants/colors';
import {ProcessLoading} from '@helpers/index';
import * as _ from 'lodash';
import useStyles from './styles';
import {images,icons } from '@assets/index';
import {useSelector} from 'react-redux';

const EditableCell = ({
    value: initialValue,
    row : {original},
    column: { id },
    updateMyDataRow 
}) => {
    const [value, setValue] = React.useState(initialValue);
    const classes = useStyles();
    const onChange = (e) => {
        setValue(e.target.value);
    };
    const onBlur = () => {
        updateMyDataRow(original, id, value);
    };
    React.useEffect(() => {
        setValue(initialValue);
    }, [initialValue]);
  
    return <input 
        className={classes.inputStyles} 
        value={value} 
        onChange={onChange} 
        onBlur={onBlur} 
    />;
};

function TableComponent(props) {
    const { columns: userColumns, dataList,handleChangeSort,
        checkListItem: listShowColumn=[], disableResizeAll,pagination,loadingLocal,
        updateMyDataRow,useUpdateRow,customBackground,defaultSelectCollapse
    } = props;
    const isLoading = useSelector(state=>state?.search?.status?.isLoading);
    const isLoadingSla = useSelector(state=>state?.work?.status?.isLoadingSla);
    const isLoadingReport = useSelector(state=>state?.report?.status?.isLoading);
    
    const classes = useStyles();
    const defaultColumn = React.useMemo(
        () => (useUpdateRow ? {
            minWidth : 200,
            width: 200,
            Cell: EditableCell,
        } : 
            {
                minWidth : 200,
                width: 200,
            }),
        []
    );
    // let isExpanded = {};
    const [data, setData] = useState(dataList);
    useEffect(() => {
        setData(dataList);
    }, [dataList]);
    
    const {
        getTableProps,
        getTableBodyProps,
        headerGroups,
        rows,
        allColumns,
        prepareRow,
        setColumnOrder,
        setHiddenColumns,
        visibleColumns,
        state: { expanded },
    } = useTable(
        {
            columns: userColumns,
            data,
            defaultColumn,
            reorderData,
            initialState: {
                // expanded:isExpanded
            },
            autoResetHiddenColumns:false,
            updateMyDataRow,
        },
        disableResizeAll ? '' : useResizeColumns,
        disableResizeAll ? '' : useBlockLayout,
        useGlobalFilter,
        useSortBy,
        useColumnOrder,
        useExpanded,
    );
    
    useEffect(() => {
        if (listShowColumn && Array.isArray(listShowColumn)) {
            const newData = allColumns.map((o) => o.id)
                .filter((item) => listShowColumn.findIndex((col) => col?.value == item) == -1);
            setHiddenColumns(newData);
        }
    }, [listShowColumn]);

    const reorderData = (startIndex, endIndex) => {
        const newData = [...data];
        const [movedRow] = newData.splice(startIndex, 1);
        newData.splice(endIndex, 0, movedRow);
        setData(newData);
    };

    const reorderDataHeader = (startIndex, endIndex) => {
        const newData = allColumns.map((o) => o.id).filter((item) => !listShowColumn.includes(item));
        const [movedRow] = newData.splice(startIndex, 1);
        newData.splice(endIndex, 0, movedRow);
        setColumnOrder(newData);
    };

    const checkStickyColumn=(key,column)=>{
        switch (key) {
        case 'actions':
        case 'stt':
        case 'name_code':
            return true;
        
        default:
            return false;
        }
    };

    const checkPositionLeftColumn=(key)=>{
        switch (key) {
        case 'name_request':
        case 'user_name':
        case 'create_by_name':
        case 'departmentName':
        case 'request_text':
        case 'author_department':
        case 'created_by_user':
        case 'partner_department':
        case 's_user_id':
        case 'assign_department':
        case 'user':
        case 'approved_user':
        case 'service':
        case 'type':
        case 'partner':
            return true;
        
        default:
            return false;
        }
    };

    const checkLoading =()=>{
        if(customBackground){
            return isLoadingSla || isLoadingReport || loadingLocal;
        }else{
            return isLoading; 
        }
    };
    //
    return (
        <Grid container
            style={{
                display:'flex',flexDirections:'column'
                ,justifyContent:'center',alignItems: 'center',
            }}>
            <MaUTable {...getTableProps()} className={classes.TableContainer}
                style={{backgroundColor:customBackground?customBackground : colors?.white}} >   
                <Table stickyHeader aria-label="sticky table" >
                    <TableHead>
                        {headerGroups.map((headerGroup, index) => (
                            <TableRow
                                key={index}
                                {...headerGroup.getHeaderGroupProps()}
                                // ref={droppableProvided.innerRef}  
                                className={classes.TableRowHeader}
                            >
                                {headerGroup.headers.map((column, index) => 
                                    (
                                        <TableCell
                                            key={column?.id}
                                            align='center'
                                            // {...column.getHeaderProps
                                            // (column.getSortByToggleProps())
                                            // }
                                            className={classes.TableCellHeader}
                                            style={{
                                                minWidth:50,
                                                position:checkStickyColumn(column?.id) ? 'sticky' :'unset',
                                                right:column?.id=='actions' ? 0 : 'unset',
                                                left: column?.id=='stt' ? 0 :
                                                    ( column?.id=='name_code'? 50: 'unset'),
                                                top:checkStickyColumn(column?.id) ? -5 : 'unset',
                                                backgroundColor: customBackground
                                                    ? customBackground : colors?.white
                                            }}
                                        >
                                            <div style={{
                                                display:'flex',alignItems:'center',
                                                justifyContent:checkPositionLeftColumn(column?.id) ?
                                                    'flex-start' :'center',
                                            }}>
                                                {column.render('Header')}
                                                {defaultSelectCollapse?.sort_by!==column?.id
                                                 && (column?.id =='name_request' ||
                                                column?.id =='state' || column?.id =='deadline_date' ||
                                                column?.id =='bas_limit_time' || column?.id =='process' ||
                                                column?.id =='user_name' || column?.id =='create_by_name') &&
                                                 !customBackground &&
                                                    <img style={{
                                                        marginLeft:3,
                                                        width:9,height:10, cursor:'pointer'
                                                    }} src={icons?.iconSort}
                                                    onClick={
                                                        ()=>handleChangeSort('sortBy',
                                                            {flag_sort:'desc',sort_by:column?.id})}
                                                    />
                                                }
                                                {defaultSelectCollapse?.sort_by ===column?.id
                                                 && !customBackground 
                                                    ? defaultSelectCollapse?.flag_sort =='asc'
                                                        ? <ArrowDropUpIcon
                                                            className={classes?.iconArrow}
                                                            onClick={
                                                                ()=>handleChangeSort('sortBy',
                                                                    {flag_sort:false,sort_by:false})}
                                                        />
                                                        : <ArrowDropDownIcon
                                                            className={classes?.iconArrow}
                                                            onClick={
                                                                ()=>handleChangeSort('sortBy',
                                                                    {flag_sort:'asc',sort_by:column?.id})}
                                                        />
                                                    : <div className={classes.div}/>}
                                            </div>
                                        </TableCell >
                                    )
                                )}
                            </TableRow >
                        ))}
                    </TableHead>
                    {
                        !checkLoading() &&
                    <TableBody {...getTableBodyProps() } 
                        className={classes.TableBody}
                    >
                        {rows.map((row, index) => {
                            prepareRow(row);
                            const rowProps = row.getRowProps();
                            return (
                                <TableRow
                                    key={row.original.id}
                                    {...rowProps}
                                    // ref={providedDraggable.innerRef}
                                    // isDragging={snapshot.isDragging}
                                    className={classes.TableRowData}
                                >  
                                    {row.cells.map((cell, index) => {
                                        return (
                                            <TableCell {...cell.getCellProps()}
                                                key={index}
                                                className={classes.TableCellBody}
                                                classes={{root:classes?.TableCellBody?.root}}
                                                style={{
                                                    position:checkStickyColumn(cell?.column?.id) ? 'sticky' :'unset',
                                                    right:cell?.column?.id=='actions' ? 0 : 'unset',
                                                    left:cell?.column?.id=='stt' ? 0 :
                                                        (cell?.column?.id=='name_code' ? 50 :'unset'),
                                                    top:checkStickyColumn(cell?.column?.id,cell?.column) ? -5 : 'unset',
                                                    backgroundColor: customBackground
                                                        ? customBackground : colors?.white,
                                                }}
                                                align={checkPositionLeftColumn(cell?.column?.id)
                                                    ?  'left' :'center'}
                                            > 
                                                {
                                                    cell.render('Header') === 'STT' 
                                                        ?  
                                                        (_.toNumber(row.id) +1) + 
                                                            ((pagination?.page - 1) * pagination?.limit) 
                                                        : cell.render('Cell')
                                                }

                                            </TableCell>      
                                        );
                                    })}
                                </TableRow>
                            );
                        })}
                    </TableBody>
                    }
                </Table>
            </MaUTable>
            <Box style={{width:'100%',display:'flex',
                alignItems:'center',justifyContent:'center',
                paddingTop:20}}>
                <ProcessLoading
                    isLoading={checkLoading()}
                />
            </Box>
            {
                !checkLoading() 
             && dataList && Array.isArray(dataList) && dataList.length===0 &&
                <img style={{
                    width:84,height:75,marginTop:20 
                }} src={images?.noData}/>
            }
        </Grid>
    );
}
export default React.memo(TableComponent);
