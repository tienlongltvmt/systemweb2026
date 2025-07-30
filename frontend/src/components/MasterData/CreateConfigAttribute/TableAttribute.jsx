import { Table, TableCell, TableContainer, TableHead, TableRow, TableBody, Typography, Box, Paper } from '@material-ui/core';
import React, { useState } from 'react';
import useStyles from './stylesTable';
import ButtonContainer from '@commons/Button/ButtonContainer';
import icons from '@assets/icon';
import { colunmsAttributeValues } from './data';
import CustomizePagination from '@commons/CustomizePagination';
import { useParams } from 'react-router';
import TextFieldDefault from '@commons/TextFieldDefault';

const defaultNewRow = {
    name: '',
    code: '',
    active: true,
};

const TableAttribute = (props) => {
    const classes = useStyles();
    const { dataSubmit, control, setDataSubmit } = props;
    const { id } = useParams();
    const [newRow, setNewRow] = useState(defaultNewRow);
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    // flexible attribute values
    const handleChangeTableAttribute = (name, value) => {
        setNewRow((old) => {
            return {
                ...old,
                [name]: value,
            };
        });
    };

    const handleAddNewField = () => {
        let array = [];

        const dataAddRow = { ...newRow };

        if (Array.isArray(dataSubmit?.attribute_values) && dataSubmit?.attribute_values?.length > 0) {
            dataSubmit.attribute_values.push(dataAddRow);
            setDataSubmit(dataSubmit);
        } else {
            array.push(dataAddRow);
            console.log(array, 'array');

            setDataSubmit((old) => {
                return {
                    ...old,
                    attribute_values: array,
                };
            });
        }
        setNewRow(defaultNewRow);
    };

    const handleEditTableAttribute = (position, name, value) => {
        const currentData = { ...dataSubmit };

        if (name === 'deleteFileds') {
            currentData.attribute_values.splice(position, 1);
            setDataSubmit(currentData);
            return;
        }
        currentData.attribute_values[position][name] = value;
        setDataSubmit(currentData);
    };
    const isShowAddAttribute = newRow?.code && newRow?.name ? true : false;
    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            <Paper sx={{ width: '100%' }}>
                <TableContainer>
                    <Table stickyHeader aria-label="sticky table">
                        <TableHead className={classes.TableHead}>
                            <TableRow>
                                {colunmsAttributeValues.map((column, index) => {
                                    return (
                                        <TableCell
                                            align={column?.align ?? 'left'}
                                            key={`${column}-${index}`}
                                            style={{
                                                minWidth: column.minWidth ? column.minWidth : '',
                                                height: 40
                                            }}
                                            colSpan={column?.colSpan ?? ''}
                                            width={column.width ? column.width : ''}
                                        >
                                            {<Typography style={{ fontSize: 14 }}>{column.title}
                                            { column.require && <span style={{color:'#F64E60'}}>&nbsp;*</span>}
                                            </Typography>}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>
                        <TableBody className={classes.bodyRow}>
                            <TableRow className={classes.tableRow}>
                                <TableCell align="left">
                                    <TextFieldDefault
                                        isNoLabel={true}
                                        placeholder="Nhập mã giá trị thuộc tính"
                                        name="code-row"
                                        idError="code-row"
                                        control={control}
                                        handleOnChange={(_,value)=>handleChangeTableAttribute('code',value)}
                                        value={newRow?.code}
                                        maxLength={10}
                                        isCountLength
                                    />
                                </TableCell>
                                <TableCell align="left">
                                    <TextFieldDefault
                                        isNoLabel={true}
                                        placeholder="Nhập tên giá trị thuộc tính"
                                        name="name-row"
                                        idError="name-row"
                                        control={control}
                                        handleOnChange={(_,value)=>handleChangeTableAttribute('name',value)}
                                        value={newRow?.name}
                                    />
                                </TableCell>
                                <TableCell align="left">
                                    {newRow?.active === true ? (
                                        <p className={classes.statusActionValidated}>Hiệu lực</p>
                                    ) : (
                                        <p className={classes.statusActionExpire}>Hết hiệu lực</p>
                                    )}
                                </TableCell>
                                <TableCell align="center">
                                    {isShowAddAttribute ? (

                                            <ButtonContainer
                                                style={{ backgroundColor: '#D8D8D8', borderRadius: 10, width: 61 }}
                                                title="Thêm"
                                                onClick={() => handleAddNewField()}
                                            />
                                    ) : null}
                                </TableCell>
                            </TableRow>
                            {Array.isArray(dataSubmit?.attribute_values) &&
                                dataSubmit?.attribute_values?.length > 0 &&
                                dataSubmit?.attribute_values.map((row, index) => {
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align="left">
                                                    <TextFieldDefault
                                                        isNoLabel={true}
                                                        placeholder="Nhập mã giá trị thuộc tính"
                                                        name={`code-${index}`}
                                                        idError={`code-${index}`}
                                                        control={control}
                                                        handleOnChange={(name, value) => handleEditTableAttribute(index, 'code', value)}
                                                        value={row?.code}
                                                        maxLength={10}
                                                        isCountLength
                                                    />
                                                </TableCell>
                                                <TableCell align="left">
                                                    <TextFieldDefault
                                                        isNoLabel={true}
                                                        placeholder="Nhập tên giá trị thuộc tính"
                                                        name={`name-${index}`}
                                                        idError={`name-${index}`}
                                                        control={control}
                                                        handleOnChange={(name, value) => handleEditTableAttribute(index, 'name', value)}
                                                        value={row?.name}
                                                    />
                                                </TableCell>
                                                <TableCell align="left">
                                                    {row?.active === true ? (
                                                        <p
                                                            className={classes.statusActionValidated}
                                                        >
                                                            Hiệu lực
                                                        </p>
                                                    ) : (
                                                        <p
                                                            className={classes.statusActionExpire}
                                                        >
                                                            Hết hiệu lực
                                                        </p>
                                                    )}
                                                </TableCell>
                                                {dataSubmit?.attribute_values.length > 0 ? (
                                                    <TableCell align="left">
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 , justifyContent: 'center'}}>
                                                            <>
                                                                {id && row?.id ? (
                                                                    row?.active === true ? (
                                                                        <p
                                                                            className={classes.actionUnActive}
                                                                            onClick={(name, value) =>
                                                                                handleEditTableAttribute(index, 'active', false)
                                                                            }
                                                                        >
                                                                            Hết hiệu lực
                                                                        </p>
                                                                    ) : (
                                                                        <p
                                                                            className={classes.actionActive}
                                                                            onClick={(name, value) => handleEditTableAttribute(index, 'active', true)}
                                                                        >
                                                                            Mở hiệu lực
                                                                        </p>
                                                                    )
                                                                ) : null}
                                                            </>
                                                            {
                                                                !row?.id ? 
                                                                <img
                                                                src={icons.iconCarbonDelete}
                                                                alt=""
                                                                onClick={() => handleEditTableAttribute(index, 'deleteFileds')}
                                                                style={{cursor:'pointer'}}
                                                                /> : null
                                                            }
                                                       
                                                        </div>
                                                    </TableCell>
                                                ) : (
                                                    <TableCell></TableCell>
                                                )}
                                            </TableRow>
                                        </>
                                    );
                                })}
                        </TableBody>
                    </Table>
                </TableContainer>
                <CustomizePagination limit={limit} setLimit={setLimit} setPage={setPage} page={page} total={dataSubmit?.attribute_values?.length} />
            </Paper>
        </Box>
    );
};

export default TableAttribute;
