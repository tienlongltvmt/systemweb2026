import {
    Table,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    Box,
    Paper,
} from '@material-ui/core';
import React from 'react';
import useStyles from './stylesTable';
import CustomizePagination from '@commons/CustomizePagination';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
export const colunmsDepartment = [
    {
        title: 'don_vi',
        minWidth: 200,
    },
    {
        title: 'trang_thai',
        minWidth: 200,
    },
    {
        title: 'trang_thai_dieu_chinh',
        minWidth: 200,
    },
];

const TableDepartment = (props) => {
    const classes = useStyles();
    const { dataEdit, setDataEdit, isDisable } = props;
    const { t } = useTranslation();
    // const [limit, setLimit] = React.useState(20);
    // const [page, setPage] = React.useState(1);
    // flexible attribute values

    const handleEditValue = (position, name, value) => {
        const currentData = { ...dataEdit };
        if (isDisable) return;
        if (name === 'deleteFileds') {
            currentData.detail_ids.splice(position, 1);
            setDataEdit(currentData);
            return;
        }
        currentData.detail_ids[position][name] = value;
        setDataEdit(currentData);
    };
    return (
        <Box sx={{ width: '100%', padding: '8px 0' }} className={classes.rootTable}>
            <Paper sx={{ width: '100%' }}>
                <TableContainer
                    style={{
                        maxHeight: isDisable
                            ? 'calc(100vh - 410px - 16px)'
                            : 'calc(100vh - 510px - 16px)',
                    }}
                >
                    <Table stickyHeader aria-label="sticky table">
                        <TableHead className={classes.TableHead}>
                            <TableRow>
                                {colunmsDepartment.map((column, index) => {
                                    return (
                                        <TableCell
                                            align={column?.align ?? 'left'}
                                            key={`${column}-${index}`}
                                            style={{
                                                minWidth: column.minWidth ? column.minWidth : '',
                                                height: 40,
                                            }}
                                            colSpan={column?.colSpan ?? ''}
                                            width={column.width ? column.width : ''}
                                        >
                                            {
                                                <Typography style={{ fontSize: 14 }}>
                                                    {t(column.title)}
                                                </Typography>
                                            }
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>
                        <TableBody className={classes.bodyRow}>
                            {Array.isArray(dataEdit?.detail_ids) &&
                                dataEdit?.detail_ids?.length > 0 &&
                                dataEdit?.detail_ids.map((row, index) => {
                                    return (
                                        <>
                                            <TableRow className={classes.tableRow}>
                                                <TableCell align="left">
                                                    {row?.department?.name && row?.department?.code
                                                        ? `[${row?.department?.code}] - ${row?.department?.name}`
                                                        : row?.department?.name}
                                                </TableCell>
                                                <TableCell align="left">
                                                    {row?.active === true ? (
                                                        <p
                                                            className={
                                                                classes.statusActionValidated
                                                            }
                                                        >
                                                            {t('du_dieu_kien_danh_gia')}
                                                        </p>
                                                    ) : (
                                                        <p className={classes.statusActionExpire}>
                                                            {t('khong_du_dieu_kien_danh_gia')}
                                                        </p>
                                                    )}
                                                </TableCell>
                                                <TableCell align="left">
                                                    {row?.status_adjusted === true ? (
                                                        <Box width={200}>
                                                            <p
                                                                className={
                                                                    classes.statusActionValidated
                                                                }
                                                                onClick={(name, value) =>
                                                                    handleEditValue(
                                                                        index,
                                                                        'status_adjusted',
                                                                        false
                                                                    )
                                                                }
                                                                style={{ cursor: 'pointer' }}
                                                            >
                                                                {t('du_dieu_kien_danh_gia')}
                                                            </p>
                                                        </Box>
                                                    ) : (
                                                        <p
                                                            className={classes.statusActionExpire}
                                                            onClick={(name, value) =>
                                                                handleEditValue(
                                                                    index,
                                                                    'status_adjusted',
                                                                    true
                                                                )
                                                            }
                                                            style={{ cursor: 'pointer' }}
                                                        >
                                                            {t('khong_du_dieu_kien_danh_gia')}
                                                        </p>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        </>
                                    );
                                })}
                        </TableBody>
                    </Table>
                </TableContainer>
                {/* <CustomizePagination limit={limit} setLimit={setLimit} setPage={setPage} page={page} total={dataEdit?.detail_ids?.length} /> */}
            </Paper>
        </Box>
    );
};

export default TableDepartment;
