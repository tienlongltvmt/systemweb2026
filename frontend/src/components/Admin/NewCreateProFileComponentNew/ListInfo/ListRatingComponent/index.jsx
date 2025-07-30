import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { getUserLoginForUrl, toastFail, toastSuccess } from '@commons/utils';
import TableConfiguration from '@components/Admin/configuration/TableConfiGuration';
import axios from 'axios';
import React, { useState } from 'react';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router';
import { API_END_POINT } from '@types/apiEndPoint';
import { TableCell, TableRow } from '@material-ui/core';
import { colums, nameColumns } from './colums';
import useStyles from './styles';
import { convertDateStringToLocal } from '@constants/shared';
import TableCellIcon from '@helpers/TableCellIcon';

function ListRating(props) {
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const { id } = useParams();
    const isLoading = useSelector((state) => state.search.status.isLoading);
    const [data, setData] = useState();
    const dataRow = data?.rating_groups?.map((item) => ({
        rates: item?.rates,
        department_info: item?.department_info,
        avg_rating_progress_score: item?.avg_rating_progress_score,
        avg_rating_attitude_score: item?.avg_rating_attitude_score,
        avg_rating_quality_score: item.avg_rating_quality_score,
    }));

    const handleDataRate = (request_id) => {
        const payload = {
            login: userInfo?.login,
            id: +request_id,
            params: {
                limit: 10, 
                offset: 0, //lấy từ bản ghi rating (department) số bao nhiêu
                sort: 'name', // str - sắp xếp
            },
        };
        const authorization = {
            headers: { Authorization: 'Bearer ' + userInfo?.token },
        };
        axios
            .post(
                `${API_END_POINT}/v2/common/request.request/get_request_rating_info`,
                payload,
                authorization,
            )
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { MESSAGE } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    setData(result.DATA);
                }
            })
            .catch((err) => {
                toastFail(
                    err?.result?.MESSAGE ? err?.result?.MESSAGE : `thất bại`,
                );
            });
    };
    useEffect(() => {
        if(id){
            handleDataRate(id);
        }
    }, [id]);
    // loading if done action rating

    const statusCommon = useSelector(state  => state.common.status);
    useEffect( () =>{
        if(statusCommon.isAction){
            handleDataRate(id);
        }
    },[statusCommon])
    //
    const tableRow = (item) => {
        return (
            <>
                <TableRow
                    className={classes.TableRowData}
                    hover
                    tabIndex={-1}
                >
                    <TableCell align="left" colSpan={2}>
                        {item?.department_info.name}
                    </TableCell>
                    <TableCell align="left">
                        {item?.avg_rating_progress_score}
                    </TableCell>
                    <TableCell align="left">
                        {item?.avg_rating_attitude_score}
                    </TableCell>
                    <TableCell align="left">
                        {item?.avg_rating_quality_score}
                    </TableCell>
                    <TableCell colSpan={2}></TableCell>
                </TableRow>
                {item?.rates?.map(rate => 
                    <TableRow hover tabIndex={-1}>
                        <TableCell align="left" style={{ padding: 0, width: '20%' }}>
                            {convertDateStringToLocal(rate?.rating_datetime) || ''}
                        </TableCell>
                        <TableCellIcon
                            style={{ width: '10%' }}
                            isAvatarCell
                            contentCell={rate?.reviewer.name}
                            iconCell={
                                rate?.reviewer && rate?.reviewer.avatar
                                    ? `${
                                        rate?.reviewer.avatar
                                    }`
                                    : null
                            }
                        />
                        <TableCell align="left" style={{ width: '10%' }}>
                            {rate?.rating_progress_score || ''}
                        </TableCell>
                        <TableCell align="left" style={{ width: '10%' }}>
                            {rate?.rating_attitude_score || ''}
                        </TableCell>
                        <TableCell align="left" style={{ width: '10%' }}>
                            {rate?.rating_quality_score || ''}
                        </TableCell>
                        <TableCell align="left" style={{ width: '20%' }}>
                            {rate?.rating_attitude_comment || ''}
                        </TableCell>
                        <TableCell align="left" style={{ width: '20%' }}>
                            {rate?.rating_quality_comment || ''}
                        </TableCell>
                    </TableRow> 
                )}
            </>
        );
    };

    return (
        <>
            {dataRow && dataRow.length > 0 ? (
                <div>
                    <TableConfiguration
                        isLoading={isLoading}
                        hasCheckBox={false}
                        dataTable={dataRow}
                        columns={colums}
                        nameColumns={nameColumns}
                        tableRow={tableRow}
                        pagination={{
                            defaultValue: 1,
                            selected: true,
                            totalRecord: data?.total_record,
                        }}
                    />
                </div>
            ) : (
                <div className={classes.noDataBox}>
                    <div className={classes.noDataText}>
                        Không có dữ liệu đánh giá
                    </div>
                </div>
            )}
        </>
    );
}

export default ListRating;
