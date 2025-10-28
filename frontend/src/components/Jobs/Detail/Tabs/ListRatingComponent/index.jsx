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
import { useTranslation } from 'react-i18next';
import icons from '@assets/icon';

function ListRating(props) {
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const { t } = useTranslation();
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
                authorization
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
                toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : t('thai_bai'));
            });
    };
    useEffect(() => {
        if (id) {
            handleDataRate(id);
        }
    }, [id]);
    // loading if done action rating

    const statusCommon = useSelector((state) => state.common.status);
    useEffect(() => {
        if (statusCommon.isAction) {
            handleDataRate(id);
        }
    }, [statusCommon]);
    //
    const tableRow = (item) => {
        return (
            <>
                <TableRow className={classes.TableRowData} hover tabIndex={-1}>
                    <TableCell align="left" colSpan={2}>
                        {item?.department_info.name}
                    </TableCell>
                    <TableCell align="left">{item?.avg_rating_progress_score}</TableCell>
                    <TableCell align="left">{item?.avg_rating_attitude_score}</TableCell>
                    <TableCell align="left">{item?.avg_rating_quality_score}</TableCell>
                    <TableCell colSpan={2}></TableCell>
                </TableRow>
                {item?.rates?.map((rate) => (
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
                                    ? `${rate?.reviewer.avatar
                                    }?login=${getUserLoginForUrl()}&token=${getTokenAzure()}`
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
                ))}
            </>
        );
    };
    console.log('dataRow', dataRow);
    console.log('data', data);

    const renderRatingText = (score) => {
        if (score === 1) {
            return <p className={classes.boxRatingItemTitleTextRating} style={{
                color: '#EE0000'
            }}>Rất kém</p>;
        } else if (score === 2) {
            return <p className={classes.boxRatingItemTitleTextRating} style={{
                color: '#EE0000'
            }}>Kém</p>;
        }
        else if (score === 3) {
            return <p className={classes.boxRatingItemTitleTextRating} style={{
                color: '#EE6300'
            }}>Trung bình</p>;
        }
        else if (score === 4) {
            return <p className={classes.boxRatingItemTitleTextRating} style={{
                color: '#00CD66'
            }}>Tốt</p>;
        }
        else if (score === 5) {
            return <p className={classes.boxRatingItemTitleTextRating} style={{
                color: '#00CD66'
            }}>Rất tốt</p>;
        }
    };

    const renderRatingAttitude = (score) => {
        if (score === 1) {
            return {
                icon: icons.Star1,
                text: 'Rất không hài lòng'
            };
        } else if (score === 2) {
            return {
                icon: icons.Star2,
                text: 'Không hài lòng'
            };
        }
        else if (score === 3) {
            return {
                icon: icons.Star3,
                text: 'Bình thường'
            };
        }
        else if (score === 4) {
            return {
                icon: icons.Star4,
                text: 'Hài lòng'
            };
        }
        else if (score === 5) {
            return {
                icon: icons.Star5,
                text: 'Rất hài lòng'
            };
        }
    };

    const renderRatingQuality = (score) => {
        const list = [];
        for(let i = 0; i < 5; i++) {
            if(i < score) {
                list.push(<img src={icons.enabledStar} width={28} height={28}/>)
            } else {
                list.push(<img src={icons.disabledStar} width={28} height={28}/>)
            }
        }
        return list;
    }

    return (
        <>
            {dataRow && dataRow.length > 0 ? (
                <div>
                    {/* <TableConfiguration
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
                    /> */}
                    {
                        dataRow?.map(rating => {
                            return rating?.rates?.map(rate => (
                                <div className={classes.boxRating}>
                                    <div className={classes.boxRatingName}>
                                        <div className={classes.boxRatingNameDetail}>
                                            <p className={classes.boxRatingNameDetailTitle}>{rate?.reviewer?.name}</p>
                                            <p className={classes.boxRatingNameDetailTime}>
                                                {convertDateStringToLocal(rate?.rating_datetime)}</p>
                                        </div>
                                        {/*<p>{renderRatingText(rate?.rating_progress_score)}</p> TODO: Hiển thị tính toán dựa trên tiến độ, thái độ, chất lượng --> Cần BE xử lý và trả về */}
                                    </div>
                                    <div className={classes.boxRatingItem}>
                                        <div className={classes.boxRatingItemTitle}>
                                            <p className={classes.boxRatingItemTitleText}>Tiến độ</p>
                                            <p>{renderRatingText(rate?.rating_progress_score)}</p>
                                        </div>
                                        <div className={classes.boxRatingItemTitle}>
                                            <p className={classes.boxRatingItemTitleText}>Thái độ</p>
                                            <div className={classes.boxRatingItemTitleAttitudeRating}>
                                                <img src={renderRatingAttitude(rate?.rating_attitude_score)?.icon} width={28} height={28} />
                                                <p>{renderRatingAttitude(rate?.rating_attitude_score)?.text}</p>
                                            </div>
                                            <p>{rate?.rating_attitude_comment}</p>
                                        </div>
                                        {
                                            rate?.rating_quality_score > 0 && rate?.rating_quality_comment && (
                                                <div className={classes.boxRatingItemTitle}>
                                                    <p className={classes.boxRatingItemTitleText}>Chất lượng công việc</p>
                                                    <div className={classes.boxRatingItemTitleQualityRating}>
                                                        {renderRatingQuality(rate?.rating_quality_score)}</div>
                                                    <p>{rate?.rating_quality_comment}</p>
                                                </div>
                                            )
                                        }
                                    </div>
                                </div>
                            ))
                        })
                    }
                </div>
            ) : (
                <div className={classes.noDataBox}>
                    <div className={classes.noDataText}>{t('khong_co_du_lieu_danh_gia')}</div>
                </div>
            )}
        </>
    );
}

export default ListRating;
