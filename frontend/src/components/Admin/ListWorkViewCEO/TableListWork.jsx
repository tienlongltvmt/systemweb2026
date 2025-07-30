import React, { useState } from 'react';
import { Box, TableCell, TableRow, Typography } from '@material-ui/core';
import {
    TableCellDetail,
    TableCellIcon
} from '@helpers';
import { calculateSLA, isOverDate, isOverDueDate, renderIconLevel, showTypeWork, textProcessWork, getUserLoginForUrl } from '@commons/utils';
import { getTokenAzure } from '@commons/storage';
import { colors } from '@constants/colors';
import useStyles from './styles';
import TableConfiguration from '../configuration/TableConfiGuration';
import { columns, nameColumns } from './columns';
import { useSelector } from 'react-redux';
import { convertTimeStampUTCToLocal } from '@constants/shared';
const TableListWork = (props) => {
    const classes = useStyles();
    const { userInfo, department_id, departmentName, listTaskWork,
        ChangePageDetail, handleChangeFilterWork } = props;

    const listTask = listTaskWork.DATA;
    const total_record = listTaskWork.total_records;
    const isLoading = useSelector(state => state.work.status.isLoading)

    const loginUser = getUserLoginForUrl();
    const loginToken = getTokenAzure();

    const tableRow = (item, isItemSelected, labelId, handleClick) => {
        const typeWorkObj = showTypeWork(item?.type);
        const is_over_due = item.process && item.process?.includes('Quá hạn') ? true : false;
        return (
            <TableRow
                className={classes.TableRowData}
                hover
                onClick={(event) => handleClick(event, item.id)}
                tabIndex={-1}
            >
                <TableCell align="left">
                    <TableCellIcon
                        isTypeWorkCell
                        contentCell={typeWorkObj?.label}
                        iconCell={typeWorkObj?.icon}
                    />

                </TableCell>
                <TableCell
                    component="th"
                    id={labelId}
                    classes={classes.tableCell}
                >
                    <TableCellDetail
                        content={item.name}
                        onClickDetail={() => ChangePageDetail(
                            item?.id,
                            item?.flag_approved,
                        )}
                    />
                </TableCell>
                <TableCell align="left">
                    <TableCellDetail
                        content={item.name_request}
                        onClickDetail={() => ChangePageDetail(
                            item?.id,
                            item?.flag_approved,
                        )}
                    />
                </TableCell>
                <TableCell align="left">
                    <Typography>{item.assign_department_name}</Typography>
                </TableCell>
                <TableCell align="left" className={classes.customTitle}>
                    <Typography>
                        {userInfo?.uid == item?.user?.id && 'Nhận việc'}
                        {item?.user?.id == userInfo?.uid &&
                            item?.user?.id == item?.create_uid?.id && ' / '}
                        {userInfo?.uid == item?.create_uid?.id && 'Giao việc'}
                    </Typography>
                </TableCell>
                <TableCell align="left" className={classes.customTitle}>
                    <TableCellIcon
                        isStatusCell
                        contentCell="Trạng thái"
                        propsStatus={{
                            ...item,
                            userLogged: userInfo?.uid
                        }}
                    />
                </TableCell>
                <TableCell align="left">
                    <Typography
                        style={{ color: is_over_due ? colors?.red : colors?.black }}
                    >{item.deadline_date ? convertTimeStampUTCToLocal(item.deadline_date) : '' }
                    </Typography>
                </TableCell>
                <TableCell align="left">
                    <Typography>{calculateSLA(item.bas_limit_time)}</Typography>
                </TableCell>
                <TableCell align="left">
                    <Typography style={{ fontSize: 12 }}>{item.process}</Typography>
                </TableCell>
                <TableCell align="left">
                    <TableCellIcon
                        isAvatarCell
                        departmentName={item.author_department_name}
                        email={item.work_email_create}
                        contentCell={item.create_uid.name}
                        iconCell={item.create_uid.avatar ? `${item.create_uid.avatar}`: null}
                    />
                </TableCell>
                <TableCell align="left">
                    <TableCellIcon
                        isAvatarCell
                        departmentName={item.assign_department_name}
                        email={item.work_email_user}
                        contentCell={item.user.name}
                        iconCell={item.user.avatar ? `${item.user.avatar}`: null}
                    />
                </TableCell>
                <TableCell align="left">
                    <TableCellIcon
                        isLevelWorkCell
                        iconStyles={styles?.iconStyles}
                        listIconCell={renderIconLevel({
                            impact_id: item.default_impact,
                            urgency_id: item.default_urgency
                        })}
                    />
                </TableCell>
            </TableRow>
        );
    };

    return (
        <div style={{ paddingBottom: 30 }}>
            <Box className={classes?.boxContainer}>
                <Box style={{ display: 'flex' }}>
                    <Box className={classes?.boxTotal}>
                        <Typography className={classes?.txtNameField}>Tổng cộng:&ensp;</Typography>
                        <Typography className={classes?.txtTotal}>
                            {total_record}
                        </Typography>
                    </Box>
                    <Box className={classes?.boxUrgency}>
                        <Typography className={classes?.txtNameField}>Khẩn:&ensp;</Typography>
                        <Typography className={classes?.txtTotal}>
                            {listTaskWork?.count_rq_not_done_urgency ? listTaskWork?.count_rq_not_done_urgency : 0}
                        </Typography>
                    </Box>
                    <Box className={classes?.boxUrgency}>
                        <Typography className={classes?.txtNameField}>Không khẩn:&ensp;</Typography>
                        <Typography className={classes?.txtTotal}>
                            {listTaskWork?.count_rq_not_done_not_urgency ? listTaskWork?.count_rq_not_done_not_urgency : 0}
                        </Typography>
                    </Box>
                    <Box className={classes?.boxNoUrgency}>
                        <Typography className={classes?.txtNameField} style={{ color: 'red' }}>
                            Quá hạn:&ensp;</Typography>
                        <Typography className={classes?.txtTotal} style={{ color: 'red' }}>
                            {listTaskWork?.count_received_over_due ? listTaskWork?.count_received_over_due : 0}
                        </Typography>
                    </Box>
                </Box>
            </Box>
            <Box className={classes?.boxSearch}>

            </Box>
            <TableConfiguration
                isLoading={isLoading}
                dataTable={listTask}
                columns={columns}
                nameColumns={nameColumns}
                tableRow={tableRow}
                handleChangePageList={handleChangeFilterWork}
                pagination={{
                    defaultValue: 1,
                    selected: true,
                    totalRecord: total_record ? total_record : 0
                }}
                hasCheckBox={false}
            />

        </div>
    );
};
export default React.memo(TableListWork);

const styles = {
    iconStyles: {
        width: 10, height: 20
    }
};